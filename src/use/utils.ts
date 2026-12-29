import type { Ref } from "vue"
import type { JsonServiceClient } from "@servicestack/client"
import { isRef, nextTick, unref } from "vue"
import type { ApiRequest, IReturn, TransitionRules } from "@/types"
import { ApiResult, appendQueryString, enc, lastLeftPart, nameOf, omit, setQueryString, toDate, toLocalISOString, toTime } from "@servicestack/client"
import { assetsPathResolver } from "./config"
import { Sole } from "./config"

// Dates without a timezone are displayed as they are. Converting them to UTC would change them, and change them
// again each time the input is updated
const unzonedDate = (value:any) => typeof value == 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value)

// A date without a time, or midnight UTC
const calendarDate = (value:any, date:Date) => typeof value == 'string'
    && (/^\d{4}-\d{2}-\d{2}([T ]00:00(:00(\.0+)?)?(Z|[+-]00:00))?$/.test(value)
        || (/^\/Date\(-?\d+([+-]0000)?\)\/$/.test(value) && date.getTime() % 86400000 === 0))

/** Convert a value to the Date to display. Values without a time (e.g. 2026-12-29) or saved as midnight UTC are
 *  calendar dates, which need to be the same day in every timezone, so they're returned as midnight local time */
export function toDisplayDate(value:any):Date|null {
    const d = toDate(value) as Date|null
    if (d == null || !calendarDate(value, d)) return d
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
}

/** Format Date into required input[type=date] format */
export function dateInputFormat(value:Date|string|Object) {
    if (value == null) return ''
    if (value instanceof Date) return isNaN(value.getTime()) ? '' : value.toISOString().substring(0,10)
    if (typeof value == 'object') return ''
    if (unzonedDate(value)) return (value as string).substring(0,10)
    // Use the same day it's displayed as
    const d = toDisplayDate(value)
    if (d == null || isNaN(d.getTime())) return ''
    return toLocalISOString(d).substring(0,10)
}

export function dateTimeInputFormat(value:Date|string|Object) {
    if (value == null || typeof value == 'object') return ''
    if (unzonedDate(value)) return (value as string).substring(0,19)
    const d = toDate(value)
    if (d == null || d.toString() == 'Invalid Date') return ''
    return d.toISOString().substring(0,19) ?? ''
}

// ServiceStack.Text uses -0000 for dates without a timezone
export const isZonedDate = (value:any) => typeof value == 'string'
    && (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/i.test(value) || /^\/Date\(-?\d+(\+\d{4}|-(?!0000)\d{4})?\)\/$/.test(value))

/** Convert a date with a timezone to the local time a form edits it in. Other values are returned as they are */
export function toLocalDateTime(value:any) {
    if (!isZonedDate(value)) return value
    const d = toDisplayDate(value)
    return d == null || isNaN(d.getTime()) ? value : toLocalISOString(d)
}

/** Convert the local time entered in a form to what's sent to the API, which is only changed to UTC when the date it
 *  replaces has a timezone or, if there isn't one, when the App uses UTC dates.
 *  Returns the original date if it wasn't changed, so that saving a form doesn't modify it. */
export function fromLocalDateTime(value:any, origValue:any, utc?:boolean) {
    if (!unzonedDate(value)) return value
    if (origValue == null || origValue === '' ? !utc : !isZonedDate(origValue)) return value
    const minutes = (x:any) => String(x).substring(0,16)
    const seconds = /T\d{2}:\d{2}:\d{2}/.test(value) ? 19 : 16
    if (origValue && minutes(value) === minutes(toLocalDateTime(origValue))
        && (seconds === 16 || value.substring(0,19) === toLocalDateTime(origValue))) {
        return origValue.startsWith('/Date(') ? (toDate(origValue) as Date).toISOString() : origValue
    }
    const d = new Date(value)
    return isNaN(d.getTime()) ? value : d.toISOString()
}

/** Format TimeSpan or Date into required input[type=time] format */
export function timeInputFormat(s?:string|number|Date|null) { return s == null ? '' : toTime(s) }

export function textInputValue(type:string, value:any) {
    if (Sole.config.inputValue)
        return Sole.config.inputValue(type,value)
    
    if (type === 'date') {
        return dateInputFormat(value)
    } else if (type === 'datetime-local') {
        return dateTimeInputFormat(value)
    } else if (type === 'time') {
        return timeInputFormat(value)
    } else if (type === 'number' || type === 'range') {
        return value == null || value === '' ? '' : Number(value)
    }
    return value
}


/** Check if the value of a Form Input is different to the value it was populated with */
export function inputValueChanged(type:string, newValue:any, origValue:any) {
    if (type !== 'date' && type !== 'datetime-local') return newValue != origValue
    // Compare what the input displays, otherwise saving a form would lose the time of dates that weren't changed
    const inputValue = (value:any) => `${textInputValue(type, value) ?? ''}`.replace(/(T\d{2}:\d{2}(:\d{2})?)\.0+$/, '$1').replace(/(T\d{2}:\d{2}):00$/, '$1')
    return inputValue(newValue) !== inputValue(origValue)
}

/** Double set reactive Ref<T> to force triggering updates */
export function setRef($ref:Ref<any>, value:any) {
    $ref.value = null
    nextTick(() => $ref.value = value)
}
  
/** Returns a dto with all Refs unwrapped */
export function unRefs(o:any) {
    Object.keys(o).forEach(k => {
        const val = o[k]
        o[k] = isRef(val) ? unref(val) : val
    })
    return o
}

/** Update reactive `transition` class based on Tailwind animation transition rule-set */
export function transition(rule:TransitionRules, transition:Ref<string>, show:boolean) {
    if (show) {
        transition.value = rule.entering.cls + ' ' + rule.entering.from
        setTimeout(() => transition.value = rule.entering.cls + ' ' + rule.entering.to, 0)
    } else {
        transition.value = rule.leaving.cls + ' ' + rule.leaving.from
        setTimeout(() => transition.value = rule.leaving.cls + ' ' + rule.leaving.to, 0)
    }
}

/** Set focus to the next element inside a HTML Form */
export function focusNextElement(opt?:{ after?:HTMLInputElement }) {
    if (typeof document == 'undefined') return
    let elActive = opt?.after || document.activeElement as HTMLInputElement
    let form = elActive && elActive.form
    if (form) {
        let sel = ':not([disabled]):not([tabindex="-1"])'
        let els = form.querySelectorAll(`a:not([disabled]), button${sel}, input[type=text]${sel}, [tabindex]${sel}`)
        let focusable = Array.prototype.filter.call(els,
            el => el.offsetWidth > 0 || el.offsetHeight > 0 || el === elActive);
        let index = focusable.indexOf(elActive);
        if (index > -1) {
            let elNext = focusable[index + 1] || focusable[0];
            elNext.focus();
        }
    }
}

/** Resolve Request DTO name from a Request DTO instance */
export function getTypeName(type?:string|InstanceType<any>|Function) {
    if (!type) return null
    if (typeof type == 'string')
        return type
    const dto = typeof type == 'function' 
        ? new type() 
        : typeof type == 'object' 
            ? type
            : null
    if (!dto) 
        throw new Error(`Invalid DTO Type '${typeof type}'`)
    if (typeof dto['getTypeName'] != 'function') 
        throw new Error(`${JSON.stringify(dto)} is not a Request DTO`)
    const ret = dto.getTypeName() as string
    if (!ret) 
        throw new Error('DTO Required')
    return ret
}

/** HTML Tag builder */
export function htmlTag(tag:string,child?:string,attrs?:any) {
    if (!attrs) attrs = {}
    let cls = attrs.cls || attrs.className || attrs['class']
    if (cls) {
        attrs = omit(attrs,['cls','class','className'])
        attrs['class'] = cls
    }
    return child == null
        ? `<${tag}` + htmlAttrs(attrs) + `/>`
        : `<${tag}` + htmlAttrs(attrs) + `>${child||''}</${tag}>`
}

/** Convert object dictionary into encoded HTML attributes */
export function htmlAttrs(attrs:any) {
    return Object.keys(attrs).reduce((acc,k) => `${acc} ${k}="${enc(`${attrs[k]}`)}"`, '')
}

/** Convert HTML Anchor attributes into encoded HTML attributes */
export function linkAttrs(attrs:{href:string,cls?:string,target?:string,rel?:string}) {
    return Object.assign({target:'_blank',rel:'noopener','class':'text-blue-600'},attrs)
}

/** Resolve Absolute URL from relative path */
export function toAppUrl(url:string) {
    return assetsPathResolver(url)
}

let scalarTypes = ['string','number','boolean','null','undefined']

/** Check if value is a scalar type */
export function isPrimitive(value:any) { return scalarTypes.indexOf(typeof value) >= 0 || value instanceof Date }

/** Check if value is a non-scalar type */
export function isComplexType(value:any) { return !isPrimitive(value) }

export function parseJson(json?:string|null) {
    return typeof json == 'string' ? JSON.parse(json) : null
}

export function pushState(args:Record<string,any>, clear?:boolean) {
    if (typeof history != 'undefined') {        
        const url = clear
            ? appendQueryString(lastLeftPart(location.href,'?'), args)
            : setQueryString(location.href, args)
        history.pushState({}, '', url)
    }
}

export function scopedExpr(src:string, ctx:Record<string,any>) {
    const invalidTokens = ['function','Function','eval','=>',';']
    if (invalidTokens.some(x => src.includes(x))) {
        throw new Error(`Unsafe script: '${src}'`)
    }

    const scope = Object.assign(Object.keys(globalThis).reduce((acc,k) => { 
        acc[k] = undefined; return acc 
        }, {} as Record<string,any>)
        , ctx)
    return (new Function( "with(this) { return (" + src + ") }")).call(scope)
}

export function copyText(text:string) {
    if (typeof navigator != 'undefined') navigator.clipboard.writeText(text)
}

export function fromCache(key:string) {
    const json = Sole.config.storage!.getItem(key)
    const ret = json
        ? JSON.parse(json)
        : null
    return ret
}
export function swrCacheKey<TResponse>(request:IReturn<TResponse> | ApiRequest, args?: any) {
    const key = appendQueryString(`swr.${nameOf(request)}`, !args ? request : Object.assign({}, request, args))
    return key
}
export function swrClear<TResponse>(options:{ request:IReturn<TResponse> | ApiRequest, args?: any }) {
    if (options.request) {
        const key = swrCacheKey(options.request, options.args)
        Sole.config.storage!.removeItem(key)
    }
}
export async function swrApi<TResponse>(client:JsonServiceClient, request:IReturn<TResponse> | ApiRequest, fn:(r:ApiResult<TResponse>) => void, args?: any, method?: string) {
    const key = swrCacheKey(request, args)

    fn(new ApiResult({ response: fromCache(key) }))
    const api = await client.api(request, args, method)
    if (api.succeeded && api.response) {
        api.response._date = new Date().valueOf()
        const json = JSON.stringify(api.response)
        Sole.config.storage!.setItem(key, json)
        fn(api)
    }
    return api
}

export function createDebounce(fn:Function, delayMs?:number) {
    let timeout:number|null = null;
    return (...args:any[]) => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => {
        fn(...args);
        }, delayMs || 100)
    }
}

export function asStrings(o?:string|string[]|null) { return typeof o == 'string' ? o.split(',') : o || [] }
export function asOptions(all:string[],exclude?:null|string|string[]) {
    const exc = asStrings(exclude)
    return all.reduce((acc:{[k:string]:boolean},x:string) => { acc[x]=!exc.includes(x); return acc }, {})
}

export function delay(ms:number) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

export function uniqueIgnoreCase(list:string[]) {
    const ret:string[] = []
    const retLower:string[] = []
    for (const x of list) {
        const lower = x.toLowerCase()
        if (!retLower.includes(lower)) {
            ret.push(x)
            retLower.push(lower)
        }
    }
    return ret
}

export function useUtils() {
    return {
        dateInputFormat,
        dateTimeInputFormat,
        timeInputFormat,
        textInputValue,
        setRef,
        unRefs,
        transition,
        focusNextElement,
        getTypeName,
        htmlTag,
        htmlAttrs,
        linkAttrs,
        toAppUrl,
        isPrimitive,
        isComplexType,
        pushState,
        scopedExpr,
        copyText,
        fromCache,
        swrCacheKey,
        swrClear,
        swrApi,
        asStrings,
        asOptions,
        createDebounce,
        delay,
        uniqueIgnoreCase,
    }
}

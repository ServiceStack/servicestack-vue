// @ts-nocheck
/**
 * useSchemas - fetches JSON Schemas on demand, instead of loading the whole App metadata.
 *
 *     const { model, api, loadModel } = useSchemas()
 *     const coupon = model('Coupon')      // undefined until it arrives, then reactive
 *     await loadModel('Coupon')           // or await it directly
 *
 * Two endpoints, both already served as JSON:
 *   /auto/{Model}.json          a Data Model + the CRUD API schemas available on it
 *   /schema/{RequestDto}.json   a single API schema
 *
 * Results are cached per name and in-flight requests are shared, so a grid of 25 rows all
 * referencing the same Model fetches it once. Failures cache as null rather than retrying
 * on every render.
 *
 * Depends only on vue - the fetch is plain, so no client needs providing.
 */

import { reactive } from "vue"
import { mapGet } from "@servicestack/client"
import { asStrings } from "../../use/utils"

/**
 * The schema describing the rows a Model's Query API returns. IQueryDb<From,Into> projects
 * into a different shape to the table it reads, and the server emits that as `viewModel`;
 * everything else queries the Data Model itself. Grids, column lists and cell formatting all
 * describe rows, so they all go through here - only the write forms use `model`.
 */
export const rowSchema = auto => auto?.viewModel ?? auto?.model ?? null

const cache = reactive({ models: {}, apis: {} })
const inflight = new Map()

function load(store, name, url) {
    if (!name) return Promise.resolve(null)
    if (name in store) return Promise.resolve(store[name])

    if (!inflight.has(url)) {
        inflight.set(url, fetch(url, { headers: { Accept: 'application/json' } })
            .then(res => res.ok ? res.json() : null)
            .catch(() => null)
            .then(value => {
                store[name] = value
                inflight.delete(url)
                return value
            }))
    }
    return inflight.get(url)
}

export function useSchemas() {
    return {
        /** the Model's schema, or undefined while it loads - starts the fetch on first ask */
        model(name) {
            if (name && !(name in cache.models)) load(cache.models, name, `/auto/${name}.json`)
            return name ? cache.models[name] : null
        },
        /** the API's schema, or undefined while it loads */
        api(request) {
            if (request && !(request in cache.apis)) load(cache.apis, request, `/schema/${request}.json`)
            return request ? cache.apis[request] : null
        },
        loadModel: name => load(cache.models, name, `/auto/${name}.json`),
        loadApi: request => load(cache.apis, request, `/schema/${request}.json`),
    }
}

const ACTION_OF = { Query: 'query', Create: 'create', Update: 'update', Patch: 'update', Delete: 'delete', Save: 'save' }

const namesOf = names => asStrings(names).map(x => x.trim()).filter(x => x)

async function fetchSchema(url) {
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    const json = await res.json().catch(() => null)
    if (!res.ok || !json) throw mapGet(json ?? {}, 'responseStatus') || { message: `${res.status} ${res.statusText}`, errors: [] }
    return json
}

/**
 * The /auto/{Model}.json envelope for a Data Model. Naming its `apis` uses those instead of the first
 * API of each kind, for when a Model has several, e.g. QueryMyLoans and QueryAllLoans.
 * Isn't cached as it only contains what the current user can access.
 */
export async function loadAutoSchema(type, apis) {
    const names = namesOf(apis)
    const auto = await fetchSchema(`/auto/${type || names[0]}.json`)
    if (!names.length) return auto

    const to = { ...auto }
    for (const action of Object.values(ACTION_OF)) delete to[action]
    for (const api of await Promise.all(names.map(name => fetchSchema(`/schema/${name}.json`)))) {
        const action = ACTION_OF[api.operation]
        if (!action) throw { message: `${api.request ?? api.title} is not an AutoQuery API`, errors: [] }
        to[action] = api
    }
    return to
}

/** The names a schema uses for these columns, which can be in any case, e.g. roomType -> RoomType */
export function schemaColumns(columns, properties) {
    const names = Object.keys(properties ?? {})
    return namesOf(columns).map(column => {
        const name = names.find(x => x.toLowerCase() === column.toLowerCase())
        if (!name) console.warn(`Column '${column}' does not exist, expected: ${names.join(', ')}`)
        return name
    }).filter(x => x)
}

const breakpoints = {
    xs: 'xs:table-cell', sm: 'sm:table-cell', md: 'md:table-cell',
    lg: 'lg:table-cell', xl: 'xl:table-cell', '2xl': '2xl:table-cell', never: '',
}
/** Hides a column on screens smaller than its breakpoint, as DataGrid's visibleFrom does */
export function visibleFromClass(visibleFrom, column) {
    const breakpoint = visibleFrom && mapGet(visibleFrom, column)
    return breakpoint ? `hidden ${breakpoints[breakpoint] ?? ''}` : ''
}

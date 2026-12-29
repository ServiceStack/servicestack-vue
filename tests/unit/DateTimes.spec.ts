import { createApp, h, nextTick, ref } from 'vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import { ApiResult, toLocalISOString } from '@servicestack/client'
import { expect, test, vi } from 'vitest'
import ServiceStackVue from '../../src/index'
import ApiFormSchema from '../../src/components/schema/ApiFormSchema.vue'
import AutoQuerySchema from '../../src/components/schema/AutoQuerySchema.vue'
import AutoCreateForm from '../../src/components/AutoCreateForm.vue'
import AutoEditForm from '../../src/components/AutoEditForm.vue'
import AutoForm from '../../src/components/AutoForm.vue'
import { useMetadata } from '../../src/use/metadata'
import { fromLocalDateTime, toLocalDateTime } from '../../src/use/utils'

const local = (utc: string) => toLocalISOString(new Date(utc))
const utcOf = (value: string) => new Date(value).toISOString()

// These need to pass in every timezone, e.g. TZ=America/New_York and TZ=Australia/Perth
test('dates with a timezone are edited in local time and sent as UTC', () => {
    for (const value of ['2026-12-01T09:00:00Z', '2026-12-01T17:00:00+08:00', '/Date(1796115600000)/', '/Date(1796115600000+0000)/']) {
        expect(toLocalDateTime(value), value).toBe(local('2026-12-01T09:00:00Z'))
        expect(fromLocalDateTime('2026-12-02T10:30', value), value).toBe(utcOf('2026-12-02T10:30'))
    }
    // Unchanged dates are sent as they were, which keeps the fraction and seconds that inputs don't display
    for (const value of ['2026-12-01T09:00:00Z', '2026-12-01T09:00:12.3456789Z', '2026-12-01T00:00:00Z'])
        for (const length of [16, 19]) expect(fromLocalDateTime(toLocalDateTime(value).substring(0, length), value), value).toBe(value)
    expect(fromLocalDateTime(toLocalDateTime('/Date(1796115600000)/'), '/Date(1796115600000)/')).toBe('2026-12-01T09:00:00.000Z')
    // Midnight UTC is a day without a time
    expect(toLocalDateTime('2026-12-01T00:00:00Z')).toBe('2026-12-01T00:00:00')
})

test('dates without a timezone are not changed', () => {
    for (const value of ['2026-12-01T09:00:00', '2026-12-01', '/Date(1796115600000-0000)/', '', null, undefined, 1])
        expect(toLocalDateTime(value)).toBe(value)
    for (const utc of [true, false]) {
        expect(fromLocalDateTime('2026-12-02T10:30', '2026-12-01T09:00:00', utc)).toBe('2026-12-02T10:30')
        expect(fromLocalDateTime('2026-12-02T10:30', '/Date(1796115600000-0000)/', utc)).toBe('2026-12-02T10:30')
        for (const value of ['2026-12-02', '', null, '2026-12-02T10:30:00Z']) expect(fromLocalDateTime(value, null, utc)).toBe(value)
    }
    expect(fromLocalDateTime('2026-12-02T10:30', null)).toBe('2026-12-02T10:30')
    expect(fromLocalDateTime('2026-12-02T10:30', null, true)).toBe(utcOf('2026-12-02T10:30'))
})

const input = { type: 'datetime-local' }
const date = (name: string) => ({ name, type: 'Nullable`1', genericArgs: ['DateTime'], isValueType: true, input })
const Id = { name: 'Id', type: 'Int32', isValueType: true, isPrimaryKey: true }
const op = (name: string, method: string, impl: string, properties: any[]) => ({ method, returnType: { name: 'IdResponse' }, ...(impl ? { dataModel: { name: 'Loan' } } : {}),
    request: { name, namespace: 'x', implements: impl ? [{ name: impl, genericArgs: ['Loan'] }] : [], inherits: null, properties } })
const metadata = (utcDateTimes?: boolean): any => ({
    app: {}, config: { utcDateTimes }, types: [],
    api: { types: [{ name: 'Loan', namespace: 'x', properties: [Id, date('LoanDate'), date('Returned')] }], operations: [
        op('CreateLoan', 'POST', 'ICreateDb`1', [date('LoanDate'), date('Returned')]),
        op('PatchLoan', 'PATCH', 'IPatchDb`1', [Id, date('LoanDate'), date('Returned')]),
        op('PutLoan', 'PUT', 'IUpdateDb`1', [Id, date('LoanDate'), date('Returned')]),
        op('Remind', 'POST', '', [date('LoanDate'), date('Returned')]) ] },
})
let sent: any[] = []
const client: any = { apiForm: async (_: any, body: FormData) => { sent.push(Object.fromEntries(body.entries())); return new ApiResult({ response: {} }) } }
const field = (el: Element, id: string) => el.querySelector(`input[id=${id}]`) as HTMLInputElement
async function submit(el: Element) {
    const count = sent.length
    el.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await vi.waitFor(() => expect(sent.length).toBe(count + 1))
    return sent[count]
}

for (const utc of [true, undefined]) {
    const expected = (value: string) => utc ? utcOf(value) : value

    test(`Auto forms add dates when the App ${utc ? 'uses' : 'does not say it uses'} UTC`, async () => {
        for (const [component, type] of [[AutoCreateForm, 'CreateLoan'], [AutoForm, 'Remind']]) {
            const el = await form(component, type, metadata(utc))
            await vi.waitFor(() => expect(field(el, 'loanDate')).toBeTruthy())
            await enter(field(el, 'loanDate'), '2026-12-02T10:30')
            expect(field(el, 'loanDate').value).toBe('2026-12-02T10:30')
            expect(await submit(el)).toMatchObject({ loanDate: expected('2026-12-02T10:30') })
        }
    })

    test(`Auto forms edit dates when the App ${utc ? 'uses' : 'does not say it uses'} UTC`, async () => {
        const loanDate = '2026-12-01T09:00:12Z'
        for (const type of ['PatchLoan', 'PutLoan']) {
            const row = { id: 1, loanDate }
            const el = await form(AutoEditForm, type, metadata(utc), row)
            await vi.waitFor(() => expect(field(el, 'loanDate')).toBeTruthy())
            expect(field(el, 'loanDate').value).toContain(local(loanDate))
            await enter(field(el, 'returned'), '2026-12-03T11:00')
            const first = await submit(el)
            expect(first.returned).toBe(expected('2026-12-03T11:00'))
            expect(first.loanDate).toBe(type === 'PatchLoan' ? undefined : loanDate)
            expect(row.loanDate).toBe(loanDate)

            const el2 = await form(AutoEditForm, type, metadata(utc), row)
            await vi.waitFor(() => expect(field(el2, 'loanDate')).toBeTruthy())
            await enter(field(el2, 'loanDate'), '2026-12-02T10:30')
            expect((await submit(el2)).loanDate).toBe(utcOf('2026-12-02T10:30'))
        }
    })

    test(`schema forms add and edit dates when the App ${utc ? 'uses' : 'does not say it uses'} UTC`, async () => {
        const at = { type: 'string', format: 'date-time', ...(utc ? { ui: { utc } } : {}) }
        const properties = { Id: { type: 'integer' }, LoanDate: at, Returned: at }
        const api = (name: string, operation: string, method: string) => ({ $id: `/api/${name}`, title: name, operation, method, properties })
        const schema = { name: 'Loan', title: 'Loan', primaryKey: 'Id', model: { type: 'object', properties },
            query: api('QueryLoans', 'Query', 'GET'), create: api('CreateLoan', 'Create', 'POST'), update: api('PatchLoan', 'Patch', 'PATCH') }
        const loanDate = '2026-12-01T09:00:12Z'
        vi.stubGlobal('fetch', async (url: string, init: any = {}) => {
            if (init.body) sent.push(JSON.parse(init.body))
            return new Response(JSON.stringify(init.body ? { id: '1' } : { total: 1, results: [{ id: 1, loanDate }] }), { status: 200 })
        })
        const el = await autoQuery(schema)
        await vi.waitFor(() => expect(el.querySelector('tbody tr')).toBeTruthy())
        ;(el.querySelector('tbody tr') as HTMLElement).click()
        await vi.waitFor(() => expect(field(el, 'LoanDate')).toBeTruthy())
        expect(field(el, 'LoanDate').value).toBe(local(loanDate).substring(0, 16))
        await enter(field(el, 'Returned'), '2026-12-03T11:00')
        expect(await submit(el)).toEqual({ Id: 1, Returned: expected('2026-12-03T11:00') })

        const newButton = () => Array.from(el.querySelectorAll('button')).find(x => /^\s*New/.test(x.textContent!))
        await vi.waitFor(() => expect(newButton() && !field(el, 'LoanDate')).toBeTruthy())
        newButton()!.click()
        await vi.waitFor(() => expect(field(el, 'LoanDate')).toBeTruthy())
        await enter(field(el, 'LoanDate'), '2026-12-02T10:30')
        expect(await submit(el)).toEqual({ LoanDate: expected('2026-12-02T10:30') })
        vi.unstubAllGlobals()
    })

    test(`API forms send dates when the App ${utc ? 'uses' : 'does not say it uses'} UTC`, async () => {
        const at = { type: 'string', format: 'date-time', ...(utc ? { ui: { utc } } : {}) }
        const schema = { $id: '/api/Remind', title: 'Remind', method: 'POST', properties: { At: at, Until: at } }
        vi.stubGlobal('fetch', async (_: string, init: any) => { sent.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }) })
        // The date with a timezone belongs to the caller, so what's displayed is sent
        const el = await apiForm(schema, { Until: '2026-12-01T09:00:00Z' })
        await vi.waitFor(() => expect(field(el, 'At')).toBeTruthy())
        await enter(field(el, 'At'), '2026-12-02T10:30')
        await enter(field(el, 'Until'), '2026-12-05T10:30')
        expect(await submit(el)).toEqual({ At: expected('2026-12-02T10:30'), Until: '2026-12-05T10:30' })
        vi.unstubAllGlobals()
    })
}

test('dates in the model of an AutoForm are sent as they are displayed', async () => {
    const el = await form(AutoForm, 'Remind', metadata(true), { loanDate: '2026-12-01T09:00:00Z' })
    await vi.waitFor(() => expect(field(el, 'loanDate')).toBeTruthy())
    expect(field(el, 'loanDate').value).toContain('2026-12-01T09:00')
    await enter(field(el, 'loanDate'), '2026-12-02T10:30')
    expect((await submit(el)).loanDate).toBe('2026-12-02T10:30')
})

function mount(render: () => any) {
    const el = document.createElement('div')
    document.body.appendChild(el) // forms outside the document can't be submitted
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:all(.*)*', component: { render: () => null } }] })
    createApp({ render }).use(ServiceStackVue).use(router).provide('client', client).mount(el)
    return el
}
async function form(component: any, type: string, meta: any, modelValue?: any) {
    useMetadata().setMetadata(meta)
    return mount(() => h(component, { type, formStyle: 'card', ...(modelValue ? { modelValue } : {}) }))
}
async function autoQuery(schema: any) { return mount(() => h(AutoQuerySchema as any, { schema })) }
async function apiForm(schema: any, initial: any) {
    const value = ref(initial)
    return mount(() => h(ApiFormSchema as any, { schema, modelValue: value.value, 'onUpdate:modelValue': (x: any) => value.value = x }))
}
async function enter(el: HTMLInputElement, value: string) { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); await nextTick() }

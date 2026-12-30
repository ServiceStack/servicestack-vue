import { createApp, h, nextTick } from 'vue'
import { ApiResult } from '@servicestack/client'
import { expect, test, vi } from 'vitest'
import ServiceStackVue from '../../src/index'
import AutoEditForm from '../../src/components/AutoEditForm.vue'
import JsonSchemaForm from '../../src/components/schema/JsonSchemaForm.vue'
import SchemaInput from '../../src/components/schema/SchemaInput.vue'
import { Formats, useFormatters } from '../../src/use/formatters'
import { useMetadata } from '../../src/use/metadata'
import { dateInputFormat, textInputValue, toLocalDateTime } from '../../src/use/utils'

const { formatDate, apiValueFmt } = useFormatters() as any
const text = (html: any) => String(html).replace(/<[^>]+>/g, '')
const UTC_MIDNIGHT = '/Date(1798502400000-0000)/' // 2026-12-29T00:00:00Z

// These need to pass in every timezone, e.g. TZ=America/New_York and TZ=Australia/Perth
test('dates without a time are displayed as the same day in every timezone', () => {
    for (const value of ['2026-12-29', '2026-12-29T00:00:00', '2026-12-29T00:00:00Z', '2026-12-29T00:00:00.0000000Z', '2026-12-29T00:00:00+00:00', UTC_MIDNIGHT]) {
        expect(text(formatDate(value)), value).toBe('Dec 29, 2026')
        expect(text(apiValueFmt(value, Formats.date)), value).toBe('Dec 29, 2026')
        expect(text(apiValueFmt(value, { method: 'Intl.DateTimeFormat', options: "{dateStyle:'medium'}" })), value).toBe('Dec 29, 2026')
        expect(textInputValue('date', value), value).toBe('2026-12-29')
    }
    expect(text(apiValueFmt(UTC_MIDNIGHT))).toBe('Dec 29, 2026')
})

test('dates with a time are displayed in the local timezone', () => {
    const medium = (d: Date) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(d)
    for (const value of ['2026-12-29T18:00:00Z', '2026-12-29T03:00:00Z', '2026-12-29T18:00:00+08:00', '2026-12-29T08:00:00+08:00', '2026-12-29T19:00:00', '2026-12-29T08:00:00']) {
        const d = new Date(value)
        expect(text(formatDate(value)), value).toBe(medium(d))
        expect(text(formatDate(d)), value).toBe(medium(d))
        // Date inputs display the same day
        expect(text(formatDate(textInputValue('date', value))), value).toBe(medium(d))
    }
    const options = "{dateStyle:'medium',timeStyle:'short'}"
    expect(text(apiValueFmt('2026-12-29T00:00:00Z', { method: 'Intl.DateTimeFormat', options })))
        .toBe(new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date('2026-12-29T00:00:00Z')))
})

test('schema forms display dates and times', async () => {
    for (const at of ['2026-12-29T18:30:00', '2026-12-29T18:30:00Z', '/Date(1798569000000-0000)/']) {
        const prop = { type: 'string', format: 'date-time' }
        for (const el of [await schemaForm({ type: 'object', properties: { At: prop } }, { At: at }), await schemaInput(prop, at)])
            await vi.waitFor(() => expect((el.querySelector('input[type=datetime-local]') as HTMLInputElement).value, at).toMatch(/^2026-12-29T18:30(:00)?$/))
    }
})

test('schema forms edit dates without a time and times', async () => {
    for (const [format, value, expected] of [['date', '2026-12-29', '2026-12-29'], ['time', 'PT4H5M', '04:05'], ['time', '04:05:00', '04:05'], ['time', 'PT4H5M6S', '04:05:06']]) {
        const el = await schemaInput({ type: 'string', format }, value)
        await vi.waitFor(() => expect((el.querySelector(`input[type=${format}]`) as HTMLInputElement).value, value).toBe(expected))
    }
})

test('date inputs keep what is typed', () => {
    expect(textInputValue('date', '2026-12-29')).toBe('2026-12-29')
    expect(textInputValue('datetime-local', '2026-12-29T18:30')).toBe('2026-12-29T18:30')
    expect(textInputValue('date', '')).toBe('')
    expect(textInputValue('date', null)).toBe('')
    expect(dateInputFormat(new Date('2024-01-15'))).toBe('2024-01-15')
})

const metadata: any = {
    app: {}, types: [], api: { types: [
        { name: 'Item', namespace: 'x', properties: [
            { name: 'Id', type: 'Int32', isValueType: true, isPrimaryKey: true }, { name: 'Name', type: 'String' },
            { name: 'Day', type: 'DateTime', isValueType: true }, { name: 'At', type: 'DateTime', isValueType: true } ] } ],
    operations: [{ method: 'PATCH', returnType: { name: 'IdResponse' }, dataModel: { name: 'Item' }, request: {
        name: 'UpdateItem', namespace: 'x', implements: [{ name: 'IPatchDb`1', genericArgs: ['Item'] }], inherits: null, properties: [
            { name: 'Id', type: 'Int32', isValueType: true, isPrimaryKey: true }, { name: 'Name', type: 'String' },
            { name: 'Day', type: 'Nullable`1', genericArgs: ['DateTime'], isValueType: true, input: { type: 'date' } },
            { name: 'At', type: 'Nullable`1', genericArgs: ['DateTime'], isValueType: true, input: { type: 'datetime-local' } } ] } }] },
}

for (const [day, at] of [['2026-12-29T18:00:00', '2026-12-29T18:00:00'], ['2026-12-29T18:00:00Z', '2026-12-29T18:00:00Z'], ['/Date(1798567200000-0000)/', '/Date(1798567200000-0000)/']]) {
    test(`edit forms load ${day} and only save the fields that were changed`, async () => {
        const { el, sent } = await editForm({ id: 1, name: 'First', day, at })
        const input = (id: string) => el.querySelector(`input[id=${id}]`) as HTMLInputElement
        await vi.waitFor(() => expect(input('name')).toBeTruthy())
        expect(input('day').value).toBe(textInputValue('date', day))
        expect(input('at').value).toContain(toLocalDateTime(at) === at ? '2026-12-29T18:00' : toLocalDateTime(at).substring(0, 16))

        await type(input('name'), 'Renamed')
        el.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
        await vi.waitFor(() => expect(sent.length).toBe(1))
        expect(sent[0].body.filter((x: any) => x[0].toLowerCase() != 'id')).toEqual([['name', 'Renamed']])
        expect(sent[0].args?.reset).toBeUndefined()

        await type(input('day'), '2027-01-02')
        el.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
        await vi.waitFor(() => expect(sent.length).toBe(2))
        expect(Object.fromEntries(sent[1].body).day).toBe('2027-01-02')
    })
}

async function editForm(value: any) {
    useMetadata().setMetadata(metadata)
    const sent: any[] = []
    const client: any = { apiForm: async (_: any, body: FormData, args: any) => { sent.push({ body: [...body.entries()], args }); return new ApiResult({ response: {} }) } }
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp({ render: () => h(AutoEditForm as any, { type: 'UpdateItem', modelValue: value, formStyle: 'card' }) })
    app.use(ServiceStackVue).provide('client', client)
    app.mount(el)
    return { el, sent }
}
function mount(component: any, props: any) {
    const el = document.createElement('div')
    createApp({ render: () => h(component, props) }).use(ServiceStackVue).mount(el)
    return el
}
async function schemaForm(schema: any, value: any) { return mount(JsonSchemaForm, { schema, modelValue: value }) }
async function schemaInput(prop: any, value: any) { return mount(SchemaInput, { name: 'At', prop, schema: {}, model: {}, modelValue: value }) }
async function type(input: HTMLInputElement, value: string) { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); await nextTick() }

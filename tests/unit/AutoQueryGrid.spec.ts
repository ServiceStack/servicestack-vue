import { createApp, h } from 'vue'
import { ApiResult, JsonServiceClient } from '@servicestack/client'
import { beforeEach, expect, test, vi } from 'vitest'
import ServiceStackVue from '../../src/index'
import AutoQueryGrid from '../../src/components/AutoQueryGrid.vue'
import { setMetadata } from '../../src/use/metadata'
import { Sole } from '../../src/use/config'

const metadata = () => ({
    app: {}, plugins: {},
    api: {
        types: [{ name: 'Row', namespace: 'My', properties: [{ name: 'Id', type: 'Int32', isPrimaryKey: true }, { name: 'Name', type: 'String' }] }],
        operations: [{
            method: 'GET',
            request: { name: 'QueryRows', namespace: 'My', inherits: { name: 'QueryDb`1', genericArgs: ['Row'] }, properties: [] },
            returnType: { name: 'QueryResponse`1', genericArgs: ['Row'] },
            dataModel: { name: 'Row', namespace: 'My' },
            viewModel: { name: 'Row', namespace: 'My' },
        }],
    },
}) as any

const store: Record<string, string> = {}

beforeEach(() => {
    Object.keys(store).forEach(k => delete store[k])
    Sole.config.storage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v }, removeItem: (k: string) => { delete store[k] } } as any
    Sole.metadata.value = null
})

function setup() {
    const client = new JsonServiceClient('http://localhost')
    const api = vi.spyOn(client, 'api').mockImplementation(async () =>
        new ApiResult({ response: { total: 1, results: [{ id: 1, name: 'First <b>row</b>' }] } }) as any)
    const el = document.createElement('div')
    createApp({ render: () => h(AutoQueryGrid, { type: 'Row' }) }).use(ServiceStackVue).provide('client', client).mount(el)
    return { api, el }
}

test('loads results when metadata is already loaded', async () => {
    setMetadata(metadata())
    const { api, el } = setup()
    await vi.waitFor(() => expect(el.querySelectorAll('tbody tr').length).toBe(1))
    expect(el.textContent).toContain('First <b>row</b>')
    expect(api).toHaveBeenCalledTimes(1)
})

test('loads results when metadata is loaded after the grid is displayed', async () => {
    const { api, el } = setup()
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(api).not.toHaveBeenCalled()
    setMetadata(metadata())
    await vi.waitFor(() => expect(el.querySelectorAll('tbody tr').length).toBe(1))
    expect(api).toHaveBeenCalledTimes(1)
})

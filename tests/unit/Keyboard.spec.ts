import { createApp, defineComponent, h, nextTick, ref, type App } from 'vue'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import ServiceStackVue from '../../src/index'
import AutoQuerySchema from '../../src/components/schema/AutoQuerySchema.vue'
import ConfirmDelete from '../../src/components/ConfirmDelete.vue'
import DataGrid from '../../src/components/DataGrid.vue'
import ModalDialog from '../../src/components/ModalDialog.vue'
import Tabs from '../../src/components/Tabs.vue'

const press = (key: string, init = {}) => (document.activeElement ?? document.body)
    .dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true, ...init }))
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
const button = (el: ParentNode, text: string) => Array.from(el.querySelectorAll('button')).find(x => x.textContent!.trim() === text)!

let app: App | undefined
function mount(render: () => any) {
    const el = document.createElement('div')
    document.body.append(el)
    app = createApp({ render }).use(ServiceStackVue)
    app.mount(el)
    return el
}
beforeEach(() => { localStorage.clear(); history.replaceState(null, '', location.pathname) })
afterEach(() => { app?.unmount(); document.body.innerHTML = ''; vi.unstubAllGlobals() })

test('Escape only closes the top dialog and returns focus', async () => {
    const outer = ref(false), inner = ref(false)
    const el = mount(() => [
        h('button', { onClick: () => outer.value = true }, 'open'),
        outer.value && h(ModalDialog, { id: 'outer', onDone: () => outer.value = false }, () => [
            h('h3', 'Outer'), h('button', { onClick: () => inner.value = true }, 'open inner'),
            inner.value && h(ModalDialog, { id: 'inner', onDone: () => inner.value = false }, () => [h('h3', 'Inner'), h('input')]),
        ]),
    ])
    const open = button(el, 'open')
    open.focus(); open.click(); await wait(20)
    expect(document.activeElement!.id).toBe('outer')
    expect(document.getElementById(document.activeElement!.getAttribute('aria-labelledby')!)!.textContent).toBe('Outer')
    const openInner = button(el, 'open inner')
    openInner.focus(); openInner.click(); await wait(20)
    expect(document.activeElement!.id).toBe('inner')
    press('Escape'); await wait(300)
    expect(el.querySelector('#inner')).toBeNull()
    expect(el.querySelector('#outer')).not.toBeNull()
    expect(document.activeElement).toBe(openInner)
    // clicking outside of the inner dialog doesn't close the outer one either
    openInner.click(); await wait(20)
    el.querySelector('#inner')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(300)
    expect(el.querySelector('#inner')).toBeNull()
    expect(el.querySelector('#outer')).not.toBeNull()
    press('Escape'); await wait(300)
    expect(el.querySelector('#outer')).toBeNull()
    expect(document.activeElement).toBe(open)
})

test('Tab stays in the dialog', async () => {
    const el = mount(() => [h('button', 'outside'), h(ModalDialog, null, () => [h('input', { id: 'a' }), h('input', { id: 'b' })])])
    await wait(20)
    press('Tab', { shiftKey: true })
    expect(document.activeElement!.id).toBe('b')
    press('Tab')
    // the close button is hidden on small screens
    expect(['a', '']).toContain(document.activeElement!.id)
    expect(el.querySelector('[role=dialog]')!.contains(document.activeElement)).toBe(true)
})

test('ConfirmDelete has its own checkbox', () => {
    const el = mount(() => [h(ConfirmDelete), h(ConfirmDelete)])
    el.querySelectorAll('label')[1]!.click()
    expect(Array.from(el.querySelectorAll('input')).map(x => x.checked)).toEqual([false, true])
})

test('DataGrid headers and rows can be used from the keyboard', () => {
    const onHeaderSelected = vi.fn(), onRowSelected = vi.fn(), items = [{ id: 1, name: 'A' }]
    const el = mount(() => [
        h(DataGrid, { items, onHeaderSelected, onRowSelected, sortOf: (x: string) => x === 'name' ? 'DESC' : null }),
        h('section', h(DataGrid, { items })),
    ])
    expect(Array.from(el.querySelectorAll('thead td')).map(x => x.getAttribute('aria-sort'))).toEqual([null, 'descending', null, null])
    el.querySelectorAll<HTMLElement>('thead button')[1]!.click()
    expect(onHeaderSelected.mock.calls[0]![0]).toBe('name')
    el.querySelector<HTMLElement>('tbody tr')!.focus(); press('Enter')
    expect(onRowSelected.mock.calls[0]![0]).toEqual(items[0])
    expect(el.querySelector('section :is(thead button, tr[tabindex])')).toBeNull()
})

test('Tabs uses its own param, the arrow keys and the back button', async () => {
    const tab = (text: string) => defineComponent({ render: () => text })
    const x = { A: tab('a'), B: tab('b') }, y = { C: tab('c'), D: tab('d') }
    const el = mount(() => [h(Tabs, { id: 'x', param: 'x', tabs: x }), h(Tabs, { id: 'y', param: 'y', tabs: y })])
    await nextTick()
    const panels = () => [...el.querySelectorAll('[role=tabpanel]')].map(x => x.textContent)
    // the tabs are hidden on small screens
    el.querySelectorAll<HTMLElement>('[role=tablist]').forEach(x => x.closest('.hidden')!.classList.remove('hidden'))
    el.querySelector<HTMLElement>('#y-D')!.click(); await nextTick()
    expect(new URLSearchParams(location.search).get('y')).toBe('D')
    el.querySelector<HTMLElement>('#x-A')!.focus(); press('ArrowRight'); await nextTick()
    expect(document.activeElement!.id).toBe('x-B')
    expect(new URLSearchParams(location.search).get('x')).toBe('B')
    expect(panels()).toEqual(['b', 'd'])
    history.back(); await wait(100)
    expect(panels()).toEqual(['a', 'd'])
})

test('AutoQuerySchema asks before discarding changes', async () => {
    const properties = { Id: { type: 'integer' }, Name: { type: 'string' }, Active: { type: 'boolean' } }
    const api = (name: string, operation: string, method: string) => ({ $id: `/api/${name}`, request: name, title: name, operation, method, properties })
    const schema = { name: 'Item', primaryKey: 'Id', model: { type: 'object', properties }, query: api('QueryItems', 'Query', 'GET'), update: api('UpdateItem', 'Patch', 'PATCH') } as any
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ total: 1, results: [{ id: 1, name: 'First' }] })))
    const el = mount(() => h(AutoQuerySchema as any, { schema }, { toolbarbuttons: ({ toolbarButtonClass }: any) => h('button', { class: toolbarButtonClass }, 'Mine') }))
    await vi.waitFor(() => expect(el.querySelector('tbody tr')).not.toBeNull())
    expect(button(el, 'Mine').className).not.toBe('')
    const row = el.querySelector<HTMLElement>('tbody tr')!
    const openRow = async () => { row.focus(); press('Enter'); await wait(50) }
    const form = () => el.querySelector('form')
    const type = async (value: string) => {
        const input = form()!.querySelector<HTMLInputElement>('#Name')!
        input.focus(); input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); await nextTick()
        return input
    }

    // releasing Enter after opening a column's filters doesn't add one
    const header = el.querySelectorAll<HTMLElement>('thead button')[1]!
    header.focus(); header.click(); await wait(20)
    document.activeElement!.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })); await nextTick()
    expect(document.querySelector('#filterValue')).not.toBeNull()
    expect(document.querySelector('[role=dialog]')!.textContent).not.toContain("Name = ''")
    press('Escape'); await nextTick()
    expect(document.activeElement).toBe(header)

    // nothing has changed
    await openRow()
    expect(form()).not.toBeNull()
    press('Escape'); await wait(300)
    expect(form()).toBeNull()
    expect(document.activeElement).toBe(row)

    await openRow()
    const input = await type('Changed')
    press('Escape'); await wait(300)
    expect(form()!.textContent).toContain('Discard changes?')
    button(form()!, 'Keep editing').click(); await wait(20)
    expect(form()!.textContent).not.toContain('Discard changes?')
    expect(input.value).toBe('Changed')
    expect(document.activeElement).toBe(input)
    // or changed back
    await type('First')
    press('Escape'); await wait(300)
    expect(form()).toBeNull()

    await openRow()
    await type('Changed')
    el.querySelector('#autoForm')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(20)
    button(form()!, 'Discard').click(); await wait(20)
    expect(form()).toBeNull()
})

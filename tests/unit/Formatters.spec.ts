import { createApp, h } from 'vue'
import { test, expect } from 'vitest'
import '../../src/index'
import { formatValue, useFormatters } from '../../src/use/formatters'
import PreviewFormat from '../../src/components/PreviewFormat.vue'
import CellFormat from '../../src/components/CellFormat.vue'
import CellFormatComponent from '../../src/components/CellFormatComponent.vue'
import HtmlFormat from '../../src/components/HtmlFormat.vue'
import JsonView from '../../src/components/schema/JsonView.vue'

// Values saved by users are displayed with innerHTML, so text needs to be encoded
const HTML = `<img src=x onerror="alert(1)">`

function parse(html: any) {
    const el = document.createElement('div')
    el.innerHTML = html
    return el
}

const { currency, link, attachment, icon, setFormatters, apiValueFmt } = useFormatters()

test('encodes text values', () => {
    expect(formatValue(HTML)).toBe('&lt;img src=x onerror=&#34;alert(1)&#34;&gt;')
    expect(apiValueFmt(HTML)).toBe(formatValue(HTML))
    expect(parse(formatValue(`Tom & Jerry's "<b>"`)).textContent).toBe(`Tom & Jerry's "<b>"`)
})

test('encodes text in arrays and objects', () => {
    for (const value of [[HTML], [1, HTML], [null, HTML], { a: HTML }, { [HTML]: 1 }, [{ a: HTML }], { a: { b: HTML } }]) {
        const el = parse(formatValue(value))
        expect(el.querySelector('img'), JSON.stringify(value)).toBeNull()
        expect(el.textContent).not.toBe('')
    }
})

test('encodes text used with built-in formatters', () => {
    for (const method of ['link', 'linkTel', 'linkMailTo', 'time', 'formatDate', 'formatNumber', 'bytes', 'currency', 'relativeTime', 'hidden', 'unknownFormat']) {
        for (const attrs of [undefined, { modelValue: { name: HTML }, list: [`"><img src=x>`] }]) {
            expect(parse(formatValue(HTML, { method }, attrs)).querySelector('img'), method).toBeNull()
        }
    }
    // these display an image of their own
    for (const method of ['icon', 'iconRounded', 'attachment']) {
        for (const value of [HTML, `/a/${HTML}.png`]) {
            const imgs = Array.from(parse(formatValue(value, { method })).querySelectorAll('img'))
            expect(imgs.length, method).toBe(1)
            expect(imgs[0]!.getAttribute('onerror')).toMatch(/^iconOnError\(/)
        }
    }
})

test('does not link to URLs that run scripts', () => {
    for (const url of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', '\u0001javascript:alert(1)', 'vbscript:x']) {
        expect(parse(link(url)).querySelector('a')!.getAttribute('href')).toBe('')
        expect(parse(attachment(url)).querySelector('a')!.getAttribute('href')).toBe('')
    }
    for (const url of ['https://example.org/?a=1&b=javascript:x', '/files/a.pdf', 'mailto:a@example.org']) {
        expect(parse(link(url)).querySelector('a')!.getAttribute('href')).toBe(url)
        expect(parse(link(url)).textContent).toBe(url)
    }
})

test('formatters still return HTML', () => {
    expect(parse(link('https://example.org')).querySelector('a')!.className).toBe('text-blue-600')
    expect(parse(icon('/a.png')).querySelector('img')!.getAttribute('src')).toBe('/a.png')
    expect(parse(attachment('/files/a.png')).querySelector('a')!.textContent).toBe('a.png')
    expect(parse(currency(10, { class: 'price' })).querySelector('span.price')!.textContent).toContain('10.00')
    expect(parse(formatValue({ a: 1 })).querySelector('b')!.textContent).toBe('a')

    setFormatters({ stars: (n: number) => `<i class="stars">${n}</i>` })
    expect(parse(formatValue(5, { method: 'stars' })).querySelector('i.stars')!.textContent).toBe('5')
})

test('does not change other values', () => {
    expect(formatValue('Plain text')).toBe('Plain text')
    expect(formatValue(123)).toBe('123')
    expect(formatValue(true)).toBe(true)
    expect(formatValue(null)).toBe('')
    expect(formatValue([1, 2])).toBe('1,2')
})

const type = { name: 'Row', properties: [{ name: 'Name', type: 'String' }] }

test('components display HTML in values as text', () => {
    const text = `${HTML} & more`
    const cell = { type, propType: type.properties[0], modelValue: { name: text } }
    const components: [any, any][] = [
        [PreviewFormat, { value: text }],
        [PreviewFormat, { value: [text] }],
        [CellFormat, cell],
        [CellFormatComponent, cell],
        [HtmlFormat, { value: text }],
        [HtmlFormat, { value: { a: text } }],
        [HtmlFormat, { value: [{ a: text }] }],
        [JsonView, { value: text }],
        [JsonView, { value: { a: [text] } }],
    ]
    for (const [component, props] of components) {
        const container = document.createElement('div')
        const app = createApp({ render: () => h(component, props) })
        app.mount(container)
        expect(container.querySelector('img')).toBeNull()
        expect(container.textContent).toContain(text)
        app.unmount()
    }
})

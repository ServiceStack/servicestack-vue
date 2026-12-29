// Generates the Markdown docs included in the npm package, which AI Agents read in node_modules/@servicestack/vue/docs
//
//   npm run docs         update everything, needs https://github.com/ServiceStack/docs.servicestack.net in ../
//   npm run build-docs   only update the API reference, run by `npm run build`
//
// The guides are from docs.servicestack.net/vue/. The API reference is from this library's source, so is always accurate.
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { parse as parseSfc } from '@vue/compiler-sfc'
import { parse as parseTemplate } from '@vue/compiler-dom'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'docs')
const SITE = path.join(ROOT, '../docs.servicestack.net/MyApp/_pages/vue')
const URL = 'https://docs.servicestack.net'
const MARKER = '<!-- API reference, generated from the source by scripts/docs.mjs -->'
const referenceOnly = process.argv.includes('--reference')

// Which exports are documented on each page, others are listed in other-components.md
const PAGES = {
    'json-schema': ['AutoQuerySchema', 'ApiFormSchema', 'JsonSchemaForm', 'JsonView', 'SchemaResults', 'SchemaGrid', 'SchemaLookup', 'SortableColumn'],
    'autoquerygrid': ['AutoQueryGrid'],
    'datagrid': ['DataGrid'],
    'autoform': ['AutoForm', 'AutoCreateForm', 'AutoEditForm', 'AutoViewForm'],
    'custom-autoforms': ['AutoFormFields', 'DynamicInput'],
    'form-inputs': ['TextInput', 'TextareaInput', 'SelectInput', 'CheckboxInput', 'InputDescription'],
    'custom-inputs': ['LookupInput'],
    'fileinput': ['FileInput'],
    'taginput': ['TagInput'],
    'combobox': ['Combobox'],
    'autocomplete': ['Autocomplete'],
    'markdown': ['MarkdownInput'],
    'modals': ['ModalDialog', 'SlideOver', 'ModalLookup', 'CloseButton', 'ConfirmDelete', 'SignIn'],
    'navigation': ['Tabs', 'Breadcrumbs', 'Breadcrumb', 'NavList', 'NavListItem', 'TextLink', 'PrimaryButton', 'SecondaryButton', 'OutlineButton', 'SidebarLayout'],
    'alerts': ['Alert', 'AlertSuccess', 'ErrorSummary', 'Loading', 'FormLoading'],
    'formats': ['PreviewFormat', 'CellFormat', 'HtmlFormat', 'MarkupFormat', 'MarkupModel', 'Icon'],
    'use-client': ['useClient'],
    'use-auth': ['useAuth', 'EnsureAccess', 'EnsureAccessDialog'],
    'use-metadata': ['useMetadata'],
    'use-formatters': ['useFormatters'],
    'use-files': ['useFiles'],
    'use-config': ['useConfig'],
    'use-utils': ['useUtils'],
    'install': [],
}

// --- source ----------------------------------------------------------------

const read = file => fs.readFileSync(file, 'utf8')
const cell = s => s.replace(/\s+/g, ' ').trim()
const src = file => path.join(ROOT, 'src', file)
const typesFile = src('components/types.ts')
const useFiles = fs.readdirSync(src('use')).filter(x => x.endsWith('.ts')).map(x => src('use/' + x))

const config = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, ROOT)
const program = ts.createProgram([typesFile, src('types.ts'), ...useFiles], { ...config.options, noEmit: true })
const checker = program.getTypeChecker()
const typeFlags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
const exportsOf = file => new Map(checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file))).map(x => [x.name, x]))
const types = exportsOf(typesFile)
const hooks = new Map(useFiles.flatMap(x => [...exportsOf(x)]).filter(([name]) => /^use[A-Z]/.test(name)))
const componentNames = [...read(src('components/index.ts')).matchAll(/^export const (\w+) = \w+Vue as/gm)].map(x => x[1])

const isOurs = decl => !!decl && !decl.getSourceFile().fileName.includes('/node_modules/')
const docOf = symbol => cell(ts.displayPartsToString(symbol.getDocumentationComment(checker)))
const isOptional = symbol => !!(symbol.flags & ts.SymbolFlags.Optional)
const line = (name, optional, type, notes) => `  ${name}${optional ? '?' : ''}: ${type}${notes ? `  // ${notes}` : ''}`

function typeText(symbol) {
    // the source is easier to read than the resolved type
    const decl = symbol.declarations?.find(x => x.type && isOurs(x))
    return cell(decl ? decl.type.getText() : checker.typeToString(checker.getTypeOfSymbol(symbol), undefined, typeFlags))
}

const members = name => {
    const symbol = types.get(name)
    return symbol ? checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol)) : []
}

/** Both forms: { (e:'done'): void } and { 'done': [] } */
function eventsOf(name) {
    const symbol = types.get(name)
    if (!symbol) return []
    const type = checker.getDeclaredTypeOfSymbol(symbol)
    return type.getCallSignatures().map(signature => {
        const [e, ...args] = signature.getParameters()
        const eventType = checker.getTypeOfSymbol(e)
        return {
            name: eventType.value ?? checker.typeToString(eventType).replaceAll('"', ''),
            args: args.map(x => `${x.name}${x.valueDeclaration?.questionToken ? '?' : ''}: ${typeText(x)}`).join(', '),
            doc: cell(ts.displayPartsToString(signature.getDocumentationComment(checker))),
        }
    })
}

const cache = {}
function componentInfo(name) {
    if (cache[name]) return cache[name]
    const file = [`components/${name}.vue`, `components/schema/${name}.vue`].map(src).find(x => fs.existsSync(x))
        ?? src('components/' + read(src('components/index.ts')).match(new RegExp(`import ${name}Vue from '\\./([^']+)'`))[1])
    const { descriptor } = parseSfc(read(file))
    const info = { props: members(name + 'Props'), events: eventsOf(name + 'Emits'), expose: [], slots: [], defaults: {}, declared: null }

    const addDefaults = (object, valueOf) => {
        for (const p of object.properties) {
            const value = valueOf(p)
            if (value && !['undefined','null'].includes(cell(value.getText()))) info.defaults[p.name.getText().replace(/['"]/g, '')] = cell(value.getText().replace(/^\(\)\s*=>\s*(?:\((.*)\)|(.*))$/s, '$1$2'))
        }
    }
    const visit = n => {
        if (ts.isCallExpression(n)) {
            const fn = n.expression.getText(), args = n.arguments
            if (fn === 'withDefaults' && ts.isObjectLiteralExpression(args[1])) addDefaults(args[1], p => p.initializer)
            if (fn === 'defineExpose' && args[0] && ts.isObjectLiteralExpression(args[0])) info.expose = args[0].properties.map(p => p.name.getText())
        }
        if (ts.isPropertyAssignment(n) && n.name.getText() === 'props' && ts.isObjectLiteralExpression(n.initializer) && !info.declared) {
            info.declared = n.initializer.properties.map(p => p.name.getText())
            addDefaults(n.initializer, p => p.initializer && ts.isObjectLiteralExpression(p.initializer)
                ? p.initializer.properties.find(x => x.name?.getText() === 'default')?.initializer : null)
            return
        }
        ts.forEachChild(n, visit)
    }
    for (const block of [descriptor.script, descriptor.scriptSetup])
        if (block) visit(ts.createSourceFile('x.ts', block.content, ts.ScriptTarget.Latest, true))

    const slots = new Map()
    const visitTemplate = node => {
        if (node.tag === 'slot') {
            const dynamic = node.props.some(p => p.type === 7 && p.arg?.content === 'name')
            const slotName = node.props.find(p => p.type === 6 && p.name === 'name')?.value.content ?? 'default'
            const scope = node.props.filter(p => p.type === 7 && p.name === 'bind' && p.arg && p.arg.content !== 'name').map(p => camel(p.arg.content))
            if (!dynamic) slots.set(slotName, new Set([...(slots.get(slotName) ?? []), ...scope]))
            else info.dynamicSlots = true
        }
        node.children?.forEach(visitTemplate)
    }
    if (descriptor.template) visitTemplate(descriptor.template.ast)
    // events that aren't in the component's types, e.g. of inputs
    for (const [, e] of (descriptor.template?.content ?? '').matchAll(/\$emit\('([\w:]+)'/g))
        if (!info.events.some(x => x.name === e)) info.events.push({ name: e, args: 'value: any' })
    info.slots = [...slots].map(([slot, scope]) => ({ name: slot, scope: [...scope] }))

    // options components declare their props twice
    if (info.declared) {
        const typed = info.props.map(x => x.name)
        const differ = [...info.declared.filter(x => !typed.includes(x)), ...typed.filter(x => !info.declared.includes(x))]
        if (differ.length) problems.add(`source: ${name}Props doesn't match its props: ${differ.join(', ')}`)
    }
    return cache[name] = info
}

// --- API reference ---------------------------------------------------------

// Attributes that are used by the component or passed to another component
const ATTRS = {
    Combobox: 'The props of [Autocomplete](autocomplete.md), e.g. `label` and `placeholder`, can also be used.',
    PreviewFormat: 'Other attributes are added to its HTML element, e.g. `class`. Use `icon-class` for the icon of attachments.',
}
const attrsOf = name => name === 'Combobox' ? componentInfo('Autocomplete').props.map(x => x.name) : name === 'PreviewFormat' ? ['iconClass'] : []

// slots named after the grid's columns
const COLUMN_SLOTS = {
    AutoQuerySchema: 'row', SchemaResults: 'row', SchemaGrid: 'row', AutoQueryGrid: 'row', DataGrid: 'row',
}

function componentReference(name) {
    const { props, events, expose, slots, defaults } = componentInfo(name)
    const sb = [`### ${name}`, '']
    if (!props.length) sb.push('No props.')
    else {
        sb.push('```ts', 'defineProps<{')
        for (const p of props) {
            const value = defaults[p.name]
            sb.push(line(p.name, isOptional(p), typeText(p), [value && `default: ${value}`, docOf(p)].filter(Boolean).join('. ')))
        }
        sb.push('}>()', '```')
    }
    if (ATTRS[name]) sb.push('', ATTRS[name])
    if (events.length) {
        sb.push('', 'Events:', '', '```ts', 'defineEmits<{')
        for (const e of events) sb.push(`  (e: '${e.name}'${e.args ? ', ' + e.args : ''}): void${e.doc ? `  // ${e.doc}` : ''}`)
        sb.push('}>()', '```')
    }
    const column = COLUMN_SLOTS[name]
    if (slots.length || column) {
        const text = slots.map(x => `\`#${x.name}${x.scope.length ? `="{ ${x.scope.join(', ')} }"` : ''}\``)
        if (column) text.push('`#{column}="row"` for the cells of a column', '`#{column}-header` for its header')
        sb.push('', `Slots: ${text.join(', ')}`)
    }
    if (expose.length) sb.push('', `Available from its \`ref\`: ${expose.map(x => `\`${x}\``).join(', ')}`)
    return sb.join('\n')
}

function hookReference(name) {
    const symbol = hooks.get(name)
    const signature = checker.getTypeOfSymbol(symbol).getCallSignatures()[0]
    const sb = [`### ${name}`, '', '```ts', 'const {']
    for (const m of checker.getPropertiesOfType(checker.getReturnTypeOfSignature(signature))) {
        const type = checker.getTypeOfSymbol(m), call = type.getCallSignatures()[0], doc = docOf(m)
        const text = call ? m.name + checker.signatureToString(call, undefined, typeFlags) : `${m.name}: ${checker.typeToString(type, undefined, typeFlags)}`
        sb.push(`  ${cell(text)}${doc ? `  // ${doc}` : ''}`)
    }
    sb.push(`} = ${name}()`, '```')
    return sb.join('\n')
}

const reference = names => names.map(x => x.startsWith('use') ? hookReference(x) : componentReference(x)).join('\n\n')

/** The types that props use, so agents don't have to look for them */
function typesReference() {
    const names = ['ResponseStatus', 'ResponseError', 'ApiState', 'UploadedFile', 'InputInfo', 'InputProp', 'Column', 'Breakpoint', 'GridAllowOptions', 'GridShowOptions', 'FormStyle', 'TableStyleOptions', 'AuthenticateResponse', 'Pair', 'KeyValuePair', 'LinkInfo', 'AutoQueryGridDefaults', 'ApiPrefs', 'UiConfig']
    return [src('types.ts'), typesFile].flatMap(x => program.getSourceFile(x).statements)
        .filter(s => (ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) && names.includes(s.name.text))
        .map(s => s.getText()).join('\n\n')
}

// --- guides ----------------------------------------------------------------

const problems = new Set()
const camel = s => s.replace(/-(\w)/g, (_, c) => c.toUpperCase())
const pascal = s => camel(s)[0].toUpperCase() + camel(s).slice(1)
const HTML = /^(id|class|style|key|ref|is|slot|title|name|placeholder|type|href|src|alt|for|role|tabindex|autocomplete|rows|cols|min|max|step|pattern|maxlength|minlength|required|readonly|disabled|checked|multiple|accept|autofocus|spellcheck|width|height|target|rel|aria-.+|data-.+)$/
const DOM_EVENTS = /^(click|keyup|keydown|keypress|input|change|focus|blur|submit|mouse\w+|dblclick|paste|drop)$/

/** Examples are only useful to an agent when their props, events and slots exist */
function checkExample(page, code) {
    let ast
    try { ast = parseTemplate(code, { onError() {} }) } catch { return }
    const visit = node => {
        const name = node.tag && pascal(node.tag)
        if (name && componentNames.includes(name) && (node.tag !== name.toLowerCase() || /[A-Z]/.test(node.tag))) {
            const info = componentInfo(name), props = [...info.props.map(x => x.name), ...attrsOf(name)], events = info.events.map(x => camel(x.name))
            for (const p of node.props) {
                if (p.type === 6 || (p.name === 'bind' && p.arg?.isStatic)) {
                    const attr = p.type === 6 ? p.name : p.arg.content
                    if (!props.includes(camel(attr)) && !HTML.test(attr)) problems.add(`${page}: <${name}> has no ${attr} prop`)
                } else if (p.name === 'on' && p.arg?.isStatic) {
                    if (!events.includes(camel(p.arg.content)) && !DOM_EVENTS.test(p.arg.content)) problems.add(`${page}: <${name}> has no @${p.arg.content} event`)
                } else if (p.name === 'model') {
                    const model = p.arg?.content ?? 'modelValue'
                    if (!props.includes(camel(model))) problems.add(`${page}: <${name}> has no v-model${p.arg ? ':' + model : ''}`)
                }
            }
            if (!COLUMN_SLOTS[name] && name !== 'ModalLookup') for (const child of node.children) {
                const slot = child.tag === 'template' && child.props.find(p => p.name === 'slot')
                const slotName = slot && (slot.arg?.content ?? 'default')
                if (slotName && !info.slots.some(x => x.name === slotName)) problems.add(`${page}: <${name}> has no #${slotName} slot`)
            }
        }
        node.children?.forEach(visit)
    }
    visit(ast)
}

function checkProps(page, code) {
    const listed = [...code.split('}>()')[0].matchAll(/^\s+(\w+)\??\s*:/gm)].map(x => x[1])
    // the properties of one of the page's components
    const candidates = PAGES[page].filter(x => !x.startsWith('use')).map(x => [x, componentInfo(x).props.map(p => p.name)])
        .map(([name, props]) => [name, listed.filter(x => !props.includes(x))]).sort((a, b) => a[1].length - b[1].length)
    if (candidates[0]?.[1].length) problems.add(`${page}: defineProps lists props ${candidates[0][0]} doesn't have: ${candidates[0][1].join(', ')}`)
}

const isDeclaration = code => /^\s*define(Props|Emits)</.test(code)

function toGuide(page) {
    let text = read(path.join(SITE, page + '.md')).replace(/\r\n/g, '\n')
    const title = text.match(/^title:\s*(.+)$/m)[1].trim()
    const lines = text.replace(/^---\n.*?\n---\n/s, '').split('\n')
    const blocks = []
    let current = []
    const flush = () => { if (current.join('').trim()) blocks.push(current.join('\n').trim()); current = [] }
    for (let i = 0; i < lines.length; i++) {
        const s = lines[i]
        const fence = s.match(/^(\s*)```(.*)$/)
        if (fence) {
            const code = []
            for (i++; i < lines.length && lines[i].trim() !== '```'; i++) code.push(lines[i])
            const body = code.join('\n'), lang = fence[2].trim()
            if (isDeclaration(body)) { flush(); if (/^\s*defineProps</.test(body)) checkProps(page, body); continue }
            // examples of code in a list stay in their paragraph
            if (fence[1]) { current.push(s, ...code, lines[i]); continue }
            flush()
            if (/^(html|js|ts|vue|)$/.test(lang)) checkExample(page, body)
            blocks.push('```' + (lang === 'html' ? 'vue' : lang) + '\n' + body + '\n```')
            continue
        }
        const container = s.match(/^:::\s*(\w*)/)
        if (container) {
            flush()
            const code = []
            for (i++; i < lines.length && lines[i].trim() !== ':::'; i++) code.push(lines[i])
            blocks.push(container[1] === 'sh' ? '```sh\n' + code.join('\n').replace(/^`+|`+$/g, '') + '\n```' : code.join('\n'))
            continue
        }
        // the running examples
        const tag = s.match(/^<([a-zA-Z][\w-]*)/)?.[1]
        if (tag) {
            flush()
            const html = [s]
            const depth = () => { const all = html.join('\n'); return (all.match(new RegExp(`<${tag}\\b(?![^>]*/>)`, 'g')) ?? []).length - (all.match(new RegExp(`</${tag}>`, 'g')) ?? []).length }
            while (depth() > 0 && i + 1 < lines.length) html.push(lines[++i])
            const heading = html.join(' ').match(/^<h([1-4])[^>]*>(.*?)<\/h/s)
            if (heading) blocks.push('#'.repeat(heading[1]) + ' ' + cell(heading[2].replace(/<[^>]+>/g, '')))
            continue
        }
        if (/^#+ /.test(s)) { flush(); blocks.push(s.trim()); continue }
        if (!s.trim()) { flush(); continue }
        current.push(s)
    }
    flush()
    // labels and headings of what was removed
    const level = x => x.match(/^(#+) /)?.[1].length ?? (/^\*\*[^*]+\*\*$/.test(x) ? 9 : 0)
    let kept = blocks, before
    do {
        before = kept.length
        kept = kept.filter((x, i) => !level(x) || (i + 1 < kept.length && !(level(kept[i + 1]) && level(kept[i + 1]) <= level(x))))
    } while (kept.length !== before)
    const body = kept.join('\n\n')
        .replace(/\]\(\/(?!\/)/g, `](${URL}/`)
        .replace(new RegExp(`\\]\\(${URL}/vue/([\\w-]+)(#[\\w-]+)?\\)`, 'g'), (m, x, hash) => PAGES[x] ? `](${x}.md${hash ?? ''})` : m)
    return { title, body }
}

// --- output ----------------------------------------------------------------

const documented = new Set(Object.values(PAGES).flat())
const others = componentNames.filter(x => !documented.has(x) && x !== 'SchemaInput')
const write = (file, s) => fs.writeFileSync(path.join(OUT, file), s.trimEnd() + '\n')

fs.mkdirSync(OUT, { recursive: true })
if (!referenceOnly && !fs.existsSync(SITE)) throw new Error(`${SITE} not found, clone https://github.com/ServiceStack/docs.servicestack.net next to this repo`)

const titles = {}
for (const [page, names] of Object.entries(PAGES)) {
    let guide
    if (referenceOnly) {
        guide = read(path.join(OUT, page + '.md')).split(MARKER)[0].trimEnd()
        titles[page] = guide.match(/^# (.+)$/m)[1]
    } else {
        const { title, body } = toGuide(page)
        titles[page] = title
        guide = `# ${title}\n\n${body}`
    }
    write(page + '.md', names.length ? `${guide}\n\n${MARKER}\n\n## API Reference\n\n${reference(names)}` : guide)
}
write('other-components.md', `# Other Components\n\n${reference(others)}`)
write('types.md', `# Types\n\nTypes used by the props of several components. All types are in \`../dist\`, starting from \`../dist/index.d.ts\`.\n\n\`\`\`ts\n${typesReference()}\n\`\`\``)
write('README.md', `# @servicestack/vue

The docs for this version of the library. Each page has examples and an API Reference with every prop, its type and default, events and slots.

| Docs | Components and functions |
|---|---|
${Object.entries(PAGES).map(([page, names]) => `| [${titles[page]}](${page}.md) | ${names.map(x => `\`${x}\``).join(', ') || 'Setup'} |`).join('\n')}
| [Other Components](other-components.md) | ${others.map(x => `\`${x}\``).join(', ')} |
| [Types](types.md) | Types used by several components |

The live examples are at [docs.servicestack.net/vue/](${URL}/vue/).
`)
for (const x of problems) console.warn('WARN ' + x)
console.log(`docs: ${Object.keys(PAGES).length + 3} files, ${documented.size + others.length} components and functions${problems.size ? `, ${problems.size} problems` : ''}`)

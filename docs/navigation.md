# Navigation Components

## Tabs

The `<Tabs>` component lets you switch between different Vue components from a object component dictionary where the **Key** is used for the Tab's label and URL param and the **Value** component for the tab body.

```vue
<script setup>
import A from "./A.vue"
import B from "./B.vue"
import C from "./C.vue"
const tabs = { A, B, C }
</script>
```

The Tab's Label can alternatively be overridden with a custom **label** function, e.g:

```vue
<Tabs :tabs="tabs" :label="tab => `${tab} Tab Label`" />
```

**Tabs properties**

Use a different `id` and `param` for each `Tabs` in a page. `ArrowLeft` and `ArrowRight` change tabs from the keyboard.

## Breadcrumbs

Breadcrumb example:

```vue
<Breadcrumbs home-href="/vue/">
  <Breadcrumb href="/vue/gallery">gallery</Breadcrumb>
  <Breadcrumb>Navigation Examples</Breadcrumb>
</Breadcrumbs>
```

## NavList

Use `NavList` for rendering a vertical navigation list with Icons:

```vue
<NavList title="Explore Vue Tailwind Components">
    <NavListItem title="DataGrid" href="/vue/gallery/datagrid" :iconSvg="Icons.DataGrid">
        DataGrid Component Examples for rendering tabular data
    </NavListItem>
    <NavListItem title="AutoQuery Grid" href="/vue/gallery/autoquerygrid" :iconSvg="Icons.AutoQueryGrid">
        Instant customizable UIs for calling AutoQuery CRUD APIs
    </NavListItem>
</NavList>
```

## Link Buttons

Using `href` with Button components will style hyper links to behave like buttons:

```vue
<PrimaryButton href="https://blazor-vue.web-templates.io/" class="mr-2">
    Blazor Vue Template
</PrimaryButton>

<SecondaryButton href="/vue/">
    Vue Component Docs
</SecondaryButton>
```

## PrimaryButton

That can use **color** to render it in different colors:

```vue
<PrimaryButton>Default</PrimaryButton>
<PrimaryButton color="blue">Blue</PrimaryButton>
<PrimaryButton color="purple">Purple</PrimaryButton>
<PrimaryButton color="red">Red</PrimaryButton>
<PrimaryButton color="green">Green</PrimaryButton>
<PrimaryButton color="sky">Sky</PrimaryButton>
<PrimaryButton color="cyan">Cyan</PrimaryButton>
<PrimaryButton color="indigo">Indigo</PrimaryButton>
```

## TextLink

Tailwind `<a>` hyper links, e.g:

```vue
<TextLink href="/vue/" class="text-xl">
    docs.servicestack.net/vue
</TextLink>
```

That can also use **color** to render it in different colors:

```vue
<TextLink @click="say('Hi!')" title="Greetings">Default <b>Link</b></TextLink>
<TextLink color="purple" href="https://google.com" target="_blank" title="Google Link">Purple <b>Link</b></TextLink>
<TextLink color="red"    href="https://google.com" target="_blank" title="Google Link">Red <b>Link</b></TextLink>
<TextLink color="green"  href="https://google.com" target="_blank" title="Google Link">Green <b>Link</b></TextLink>
<TextLink color="sky"    href="https://google.com" target="_blank" title="Google Link">Sky <b>Link</b></TextLink>
<TextLink color="cyan"   href="https://google.com" target="_blank" title="Google Link">Cyan <b>Link</b></TextLink>
<TextLink color="indigo" href="https://google.com" target="_blank" title="Google Link">Indigo <b>Link</b></TextLink>
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### Tabs

```ts
defineProps<{
  tabs: {[name:string]:Component }
  id?: string  // default: 'tabs'
  param?: string  // default: 'tab'
  label?: (tab:string) => string  // default: (tab:string) => humanize(tab)
  selected?: string
  tabClass?: string
  bodyClass?: string  // default: 'p-4'
  url?: boolean  // default: true
  clearQuery?: boolean  // default: false
}>()
```

### Breadcrumbs

```ts
defineProps<{
  homeHref?: string  // default: "/"
  homeLabel?: string  // default: "Home"
}>()
```

Slots: `#default`

### Breadcrumb

```ts
defineProps<{
  href?: string
  title?: string
}>()
```

Slots: `#default`

### NavList

```ts
defineProps<{
  title?: string
}>()
```

Slots: `#default`

### NavListItem

```ts
defineProps<{
  title: string
  href: string
  icon?: ImageInfo
  iconSvg?: string
  iconSrc?: string
  iconAlt?: string
}>()
```

Slots: `#default`

### TextLink

```ts
defineProps<{
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"  // default: 'blue'
}>()
```

Slots: `#default`

### PrimaryButton

```ts
defineProps<{
  type?: "submit" | "button" | "reset"  // default: 'submit'
  href?: string
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"  // default: 'indigo'
}>()
```

Slots: `#default`

### SecondaryButton

```ts
defineProps<{
  type?: "submit" | "button" | "reset"
  href?: string
}>()
```

Slots: `#default`

### OutlineButton

```ts
defineProps<{
  type?: "submit" | "button" | "reset"  // default: 'submit'
  href?: string
}>()
```

Slots: `#default`

### SidebarLayout

No props.

Slots: `#default`, `#mobiletitlebar`

Available from its `ref`: `show`, `hide`, `toggle`

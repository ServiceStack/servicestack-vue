# JSON Schema Components

The elegance of this schema-driven approach is that you can render complete UIs directly from API schemas. There is no need to load the full ServiceStack metadata document or build a bespoke screen for every operation:

- Fetch `/schema/{Request}.json` and pass it to [ApiFormSchema](#apiformschema-and-jsonview) to render a complete form for **any API**.
- Fetch `/auto/{DataModel}.json` for an [AutoQuery API](https://docs.servicestack.net/autoquery/rdbms) and pass it to [AutoQuerySchema](#autoqueryschema) to deliver an **entire CRUD UI** with querying, filtering, sorting, paging, and Create, Edit, and Delete forms.

The components below demonstrate both approaches, together with recursive JSON Schema forms, readable responses, and generated types.

## AutoQuerySchema

`AutoQuerySchema` turns an `/auto/{Model}.json` document into a filterable, sortable, and pageable data browser. Query state is synchronized with the URL so links survive navigation and reloads.

```vue
<AutoQuerySchema :schema="bookingSchema" :client="client" :take="5" />
```

```js
const bookingSchema = await fetch(
  'https://blazor-gallery.servicestack.net/auto/Booking.json'
).then(r => r.json())
```

### Loading schemas

Use `type` to load the schema of a Data Model, which only includes the APIs that the signed in user can access:

```vue
<AutoQuerySchema type="Booking" />
```

When a Data Model has several APIs of the same kind, name the ones to use with `apis` and give each grid its own `id` to save its preferences:

```vue
<AutoQuerySchema id="MyBookings" apis="QueryMyBookings,CreateBooking,UpdateBooking" />
```

Filters, paging and the open form are kept in the page's URL, so only one grid should be used per page. It uses your App's Vue Router if it has one, otherwise the browser's history.

### Customizing columns

Choose which columns to show and from which screen size, rename them, or render them with your own templates:

```vue
<AutoQuerySchema type="Booking" selected-columns="id,name,roomType,cost"
    :visible-from="{ roomType:'sm', cost:'md' }" :header-titles="{ roomType:'Room' }">
    <template #name="{ name }"><b>{{ name }}</b></template>
</AutoQuerySchema>
```

### Toolbar buttons

The **Excel** button downloads all matching rows and **Copy URL** copies the URL of the API request. Hide them with `hide`:

```vue
<AutoQuerySchema type="Booking" hide="downloadCsv,copyApiUrl" />
```

Add your own with the `toolbarbuttons` slot:

```vue
<AutoQuerySchema type="Booking">
    <template #toolbarbuttons="{ toolbarButtonClass }">
        <button type="button" @click="archive" :class="toolbarButtonClass">Archive</button>
    </template>
</AutoQuerySchema>
```

### Discarding changes

Closing a form that's been edited with `Escape`, its close button or by clicking outside of it asks the user to confirm. **Cancel** closes it straight away.

### Responding to changes

Use the `@save` and `@delete` events to run your own code after a row is saved or deleted, e.g. to show a message:

```vue
<AutoQuerySchema type="Booking"
    @save="(response, { operation, data }) => message = `${operation === 'create' ? 'Added' : 'Updated'} ${data.Name}`"
    @delete="row => message = `Deleted ${row.name}`" />
```

## ApiFormSchema and JsonView

`ApiFormSchema` maps an API schema to its inputs and exposes request, cURL, response, error, and loading state through its default slot. `JsonView` renders the response with semantic formatting for objects, collections, dates, links, and scalar values.

```vue
<ApiFormSchema :schema="helloSchema" :client="client" v-model="request">
  <template #default="{ result, requestText, curl }">
    <pre>{{ requestText }}</pre>
    <pre>{{ curl }}</pre>
    <JsonView v-if="result" :value="result.json ?? result.text" />
  </template>
</ApiFormSchema>
```

## Recursive JsonSchemaForm

`JsonSchemaForm` supports validation, nested objects, editable arrays, enums, dates, and arbitrary dictionary properties. Bind it with `v-model` to keep the live value synchronized.

```vue
<JsonSchemaForm
  ref="form"
  :schema="formSchema"
  v-model="data"
  validate-on="change"
/>
```

## Generate typed models

The same schema and live example value can generate C#, Python, TypeScript, or JavaScript models with `generateTypes`.

```js
import { generateTypes } from '@servicestack/vue'

const generated = generateTypes({
  name: 'launch-plan.json',
  schema: formSchema,
  json: data,
  language: 'typescript',
})
```

## Schema endpoints

ServiceStack serves individual request schemas from `/schema/{RequestDto}.json` and complete AutoQuery model envelopes from `/auto/{Model}.json`. These endpoints let schema-driven pages load only the definitions they use.

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### AutoQuerySchema

```ts
defineProps<{
  type?: string  // the Data Model to load the AutoQuery Schema of, when not using `schema`
  apis?: string|string[]  // the names of the APIs to use, for a Data Model that has several of the same kind
  id?: string  // identifies this grid's saved preferences, for when several use the same Data Model
  selectedColumns?: string|string[]  // the columns to show, in order, e.g. "id,name" or ['id','name']
  visibleFrom?: {[name:string]:Breakpoint|"never"}  // the smallest screen to show a column on, e.g. { cost:'sm' } or { notes:'never' }
  headerTitles?: {[name:string]:string}  // replaces the titles of columns, e.g. { roomNumber:'Room No' }
  schema?: JsonSchema|null  // an /auto/{Model}.json document that's already been loaded
  auth?: AuthenticateResponse|null
  client?: any
  take?: number  // default: 25
  hide?: string|string[]  // toolbar buttons to hide, e.g. "downloadCsv,copyApiUrl"
  modalSizeClass?: string  // default: 'sm:max-w-3xl 3xl:max-w-6xl sm:w-full'. the max width of the create and edit dialog
  fieldClass?: string  // the layout of each field in its forms
}>()
```

Events:

```ts
defineEmits<{
  (e: 'save', response: any, info: { operation:'create'|'update', data:any, row?:any }): void  // after a row is created or updated, e.g. to show a message
  (e: 'delete', row: any): void  // after a row is deleted, with the row
}>()
```

Slots: `#toolbarbuttons="{ toolbarButtonClass }"`, `#{column}="row"` for the cells of a column, `#{column}-header` for its header

### ApiFormSchema

```ts
defineProps<{
  schema: JsonSchema
  client?: any
  modelValue?: any
  autoExecute?: boolean  // default: false
  syncUrl?: boolean  // default: false
  fieldClass?: string  // the layout of each field
}>()
```

Events:

```ts
defineEmits<{
  (e: 'update:modelValue', value: any): void
  (e: 'success', value: { json:any, result:any }): void
  (e: 'error', value: { error:any, result:any }): void
  (e: 'execute', value: { request:any, data:any }): void
  (e: 'reset'): void
}>()
```

Slots: `#default="{ requestText, curl, request, result, error, loading, data, execute, reset }"`

### JsonSchemaForm

```ts
defineProps<{
  schema?: JsonSchema|null
  modelValue?: any
  data?: any
  status?: ResponseStatus|null
  readOnly?: boolean  // default: false
  showTitle?: boolean  // default: true
  wrapper?: boolean  // default: false
  validateOn?: 'submit'|'change'  // default: 'submit'
}>()
```

Events:

```ts
defineEmits<{
  (e: 'update:modelValue', value: any): void
  (e: 'change', value: any): void
}>()
```

### JsonView

```ts
defineProps<{
  value?: any
  depth?: number  // default: 0
}>()
```

### SchemaResults

```ts
defineProps<{
  schema: JsonSchema
  query?: SchemaQuery|null
  take?: number  // default: 25
  prefsKey?: string|null
  columnOrder?: string[]|null
  visibleFrom?: {[name:string]:Breakpoint|"never"}|null
  headerTitles?: Record<string,string>|null
  selectable?: boolean  // default: false
  filterDefinitions?: AutoQueryConvention[]
  showDownloadCsv?: boolean  // default: false. show a link to download all matching rows
  showCopyApiUrl?: boolean  // default: false. show a button to copy the URL of the API request
}>()
```

Events:

```ts
defineEmits<{
  (e: 'update:query', query: SchemaQuery): void
  (e: 'rowSelected', row: any, ev?: Event): void
  (e: 'loaded', result: { results:any[], total:number }): void
}>()
```

Slots: `#toolbar`, `#{column}="row"` for the cells of a column, `#{column}-header` for its header

### SchemaGrid

```ts
defineProps<{
  items?: any[]  // default: []
  schema?: JsonSchema|null
  selectedColumns?: string[]|null
  headerTitles?: Record<string,string>|null
  visibleFrom?: {[name:string]:Breakpoint|"never"}|null
  isSelected?: ((row:any) => boolean)|null
  sortOf?: (column:string) => "ASC"|"DESC"|null|undefined  // how each column is sorted, for screen readers
}>()
```

Events:

```ts
defineEmits<{
  (e: 'rowSelected', row: any, ev?: Event): void
  (e: 'headerSelected', name: string, ev?: Event): void
}>()
```

Slots: `#header="{ column, label }"`, `#empty`, `#{column}="row"` for the cells of a column, `#{column}-header` for its header

### SchemaLookup

```ts
defineProps<{
  id: string
  prop: JsonSchema
  model: Record<string,any>
  status?: ResponseStatus|null
  label?: string|null
  help?: string|null
}>()
```

Events:

```ts
defineEmits<{
  (e: 'update:modelValue', model: Record<string,any>): void
}>()
```

### SortableColumn

```ts
defineProps<{
  name?: string
  alias?: string
}>()
```

# Format Examples

## PreviewFormat

Useful for rendering Table Cell data into different customizable formats, e.g:

### Currency

```vue
<PreviewFormat :value="50" :format="Formats.currency" />
```

### Bytes

```vue
<PreviewFormat :value="10000000" :format="Formats.bytes" />
```

### Icon

```vue
<PreviewFormat value="/pages/vue/1.jpg" :format="Formats.icon" />
```

### Icon Rounded

```vue
<PreviewFormat value="/pages/vue/1.jpg" :format="Formats.iconRounded" />
```

### Icon with custom class

```vue
<PreviewFormat value="/pages/vue/1.jpg" :format="Formats.icon" class="w-40 h-40 rounded-full" />
```

### Attachment (Image)

```vue
<PreviewFormat value="/pages/vue/1.jpg" :format="Formats.attachment" />
```

### Attachment (Document)

```vue
<PreviewFormat value="/content/hosting.md" :format="Formats.attachment" />
```

### Attachment (Document) with classes

```vue
<PreviewFormat value="/content/hosting.md" :format="Formats.attachment" 
    class="text-xl text-indigo-700 font-semibold" icon-class="w-8 h-8" />
```

### Link

```vue
<PreviewFormat value="https://servicestack.net/blazor" :format="Formats.link" />
```

### Link with class

```vue
<PreviewFormat value="https://servicestack.net/blazor" :format="Formats.link" class="text-xl" />
```

### Link Email

```vue
<PreviewFormat value="user@email.com" :format="Formats.linkMailTo" />
```

### Link Phone

```vue
<PreviewFormat value="555 123 4567" :format="Formats.linkTel" />
```

## Using Formatters

Your App and custom templates can also utilize @servicestack/vue's [built-in formatting functions](use-formatters.md) from:

```js
import { useFormatters } from '@servicestack/vue'

const {
    Formats,             // Available format methods to use in <PreviewFormat />
    formatValue,         // Format any value or object graph
    currency,            // Format number as Currency
    bytes,               // Format number in human readable disk size
    link,                // Format URL as <a> link
    linkTel,             // Format Phone Number as <a> tel: link
    linkMailTo,          // Format email as <a> mailto: link
    icon,                // Format Image URL as an Icon
    iconRounded,         // Format Image URL as a full rounded Icon
    attachment,          // Format File attachment URL as an Attachment
    hidden,              // Format as empty string
    time,                // Format duration in time format
    relativeTime,        // Format Date as Relative Time from now
    relativeTimeFromMs,  // Format time in ms as Relative Time from now
    formatDate,          // Format as Date
    formatNumber,        // Format as Number
} = useFormatters()
```

Many of these formatting functions return rich HTML markup which will need to be rendered using Vue's **v-html** directive:

```vue
<span v-html="formatValue(value)"></span>
```

## HtmlFormat

`HtmlFormat` can be used to render any Serializable object into a human-friendly HTML Format:

### Single Model

```vue
<HtmlFormat :value="tracks[0]" />
```

### Item Collections

```vue
<HtmlFormat :value="tracks" />
```

### Nested Complex Types

```vue
<HtmlFormat :value="players" />
```

### Nested Complex Types with custom classes

When needed most default classes can be overridden with a custom **classes** function that can inspect the
type, tag, depth, and row index to return a custom class. The TypeScript function shows an example of checking
these different parameters to render a custom HTML resultset:

```vue
<HtmlFormat :value="players" :classes="classes" />

<script lang="ts">
function classes(type:'array'|'object', tag:'div'|'table'|'thead'|'th'|'tr'|'td',depth:number,cls:string,index?:number)
{
    if (type === 'array') {
        if (tag === 'th') return cls.replace('text-sm text-gray-500 font-medium',' ') + (depth === 0 
            ? 'text-xs uppercase font-semibold text-indigo-700'
            : 'text-xs font-medium text-gray-500')
        if (tag === 'tr') return depth > 0 || index! % 2 == 0 ? 'bg-white' : 'bg-yellow-50'
        if (tag === 'td' && depth > 0) return 'px-4 py-3 whitespace-nowrap text-xs'
    }
    return cls
}
</script>
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### PreviewFormat

```ts
defineProps<{
  value: any
  format?: FormatInfo
  includeIcon?: boolean  // default: true
  includeCount?: boolean  // default: true
  maxFieldLength?: number  // default: 150
  maxNestedFields?: number  // default: 2
  maxNestedFieldLength?: number  // default: 30
}>()
```

Other attributes are added to its HTML element, e.g. `class`. Use `icon-class` for the icon of attachments.

### CellFormat

```ts
defineProps<{
  type: MetadataType
  propType: MetadataPropertyType
  modelValue: Object
}>()
```

### HtmlFormat

```ts
defineProps<{
  value?: any
  depth?: number  // default: 0
  fieldAttrs?: (k:string) => any
  classes?: (type:'object'|'array',tag:'div'|'table'|'thead'|'th'|'tr'|'td',depth:number,cls:string,index?:number) => string  // default: (type:'object'|'array',tag:'div'|'table'|'thead'|'th'|'tr'|'td',depth:number,cls:string,index?:number) => { return cls }
  formatText?: (text:string) => string
}>()
```

### MarkupFormat

```ts
defineProps<{
  value: any
  imageClass?: string  // default: 'w-8 h-8'
}>()
```

### MarkupModel

```ts
defineProps<{
  value: any
  imageClass?: string
  tableClass?: string
  basicTrClass?: string
  basicThClass?: string
  basicTdClass?: string
  complexTitleTrClass?: string
  complexTitleTdClass?: string
  complexBodyTrClass?: string
  complexBodyTdClass?: string
}>()
```

### Icon

```ts
defineProps<{
  image?: ImageInfo
  svg?: string
  src?: string
  alt?: string
  type?: string
}>()
```

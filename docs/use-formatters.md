# Formatting Functions and Methods

### Using Formatters

Your App and components can also utilize the built-in formatting functions in `useFormatters()`:

```js
import { useFormatters } from '@servicestack/vue'

const {
    Formats,              // Available format methods to use in <PreviewFormat />
    formatValue,          // Format any value or object graph
    currency,             // Format number as Currency
    bytes,                // Format number in human readable disk size
    link,                 // Format URL as <a> link
    linkTel,              // Format Phone Number as <a> tel: link
    linkMailTo,           // Format email as <a> mailto: link
    icon,                 // Format Image URL as an Icon
    iconRounded,          // Format Image URL as a full rounded Icon
    attachment,           // Format File attachment URL as an Attachment
    hidden,               // Format as empty string
    time,                 // Format duration in time format
    relativeTime,         // Format Date as Relative Time from now
    relativeTimeFromMs,   // Format time in ms as Relative Time from now
    relativeTimeFromDate, // Format difference between dates as Relative Time
    formatDate,           // Format as Date
    formatNumber,         // Format as Number

    setDefaultFormats,    // Set default locale, number and Date formats
    setFormatters,        // Register additional formatters for use in <PreviewFormat />
    indentJson,           // Prettify an API JSON Response
    truncate,             // Truncate text that exceeds maxLength with an ellipsis
    apiValueFmt,          // Format an API Response value
} = useFormatters()
```

Many of these formatting functions return rich HTML markup which will need to be rendered using Vue's **v-html** directive:

```vue
<span v-html="formatValue(value)"></span>
```

See the [PreviewFormat](formats.md) for examples for what each of these format functions render to.

## Set global default formats

Global default formats can be customized with `setDefaultFormats`:

```js
setDefaultFormats({
    locale: null,     // Use Browsers default local
    assumeUtc: true,
    number: null,     // Use locale Number format
    date: {
        method: "Intl.DateTimeFormat",
        options: "{dateStyle:'medium'}"
    },
    maxFieldLength: 150,
    maxNestedFields: 150,
    maxNestedFieldLength: 150,
})
```

## Register custom formatters

Use `setFormatters` to register new formatters that you want to use in `[Format("method")]` or 
within `<PreviewFormat/>` components, e.g. you could register a formatter that renders a QR Code image of the content with:

```ts
import { QRCode } from "qrcode-svg"

function qrcode(content) {
    return new QRCode({ content, padding:4, width:256, height:256 }).svg()
}

setFormatters({
    qrcode,
})
```

Where it will be able to be used within format components, e.g:

```vue
<PreviewFormat :value="url" :format="{ method:'qrcode' }" />
```

That can also be used to decorate properties in C# DTOs with the [Format Attribute](https://docs.servicestack.net/locode/formatters), e.g:

```csharp
[Format("qrcode")]
public string Code { get; set; }
```

## Overriding built-in formatters

`setFormatters` can also be to override the built-in formatting functions by registering alternative implementations for:

```ts
setFormatters({
    currency,
    bytes,
    link,
    linkTel,
    linkMailTo,
    icon,
    iconRounded,
    attachment,
    hidden,
    time,
    relativeTime,
    relativeTimeFromMs,
    formatDate,
    formatNumber,
})
```

## TypeScript Definition

TypeScript definition of the API surface area and type information for correct usage of `useFormatters()`

```ts
class Formats {
    static currency: FormatInfo;
    static bytes: FormatInfo;
    static link: FormatInfo;
    static linkTel: FormatInfo;
    static linkMailTo: FormatInfo;
    static icon: FormatInfo;
    static iconRounded: FormatInfo;
    static attachment: FormatInfo;
    static time: FormatInfo;
    static relativeTime: FormatInfo;
    static relativeTimeFromMs: FormatInfo;
    static date: FormatInfo;
    static number: FormatInfo;
    static hidden: FormatInfo;
}

/** Format any value or object graph */
function formatValue(value: any, format?: FormatInfo | null, attrs?: any): any;

/** Format number as Currency */
function currency(val: number, attrs?: any): string;

/** Format number in human readable disk size */
function bytes(val: number, attrs?: any): string;


/** Format URL as <a> link */
function link(href: string, opt?: {
    cls?: string;
    target?: string;
    rel?: string;
}): string;

/** Format email as <a> mailto: link */
function linkMailTo(email: string, opt?: {
    subject?: string;
    body?: string;
    cls?: string;
    target?: string;
    rel?: string;
}): string;

/** Format Phone Number as <a> tel: link */
function linkTel(tel: string, opt?: {
    cls?: string;
    target?: string;
    rel?: string;
}): string;

/** Format Image URL as an Icon */
function icon(url: string, attrs?: any): string;

/** Format Image URL as a full rounded Icon */
function iconRounded(url: string, attrs?: any): string;

/** Format File attachment URL as an Attachment */
function attachment(url: string, attrs?: any): string;

/** Format as empty string */
function hidden(o: any): string;

/** Format duration in time format */
function time(o: any, attrs?: any): string;

/** Format Date as Relative Time from now */
function relativeTime(val: string | Date | number, rtf?: Intl.RelativeTimeFormat): string | undefined;

/** Format difference between dates as Relative Time */
function relativeTimeFromDate(d: Date, from?: Date): string | undefined;

/** Format time in ms as Relative Time from now */
function relativeTimeFromMs(elapsedMs: number, rtf?: Intl.RelativeTimeFormat): string | undefined;

/** Format as Date */
function formatDate(d: Date | string | number, attrs?: any): string;

/** Format as Number */
function formatNumber(n: number, attrs?: any): string;

/** Set default locale, number and Date formats */
function setDefaultFormats(newFormat: DefaultFormats): void;

/** Register additional formatters for use in <PreviewFormat /> */
function setFormatters(formatters: {
    [name: string]: Function;
}): void;

/** Prettify an API JSON Response */
function indentJson(o: any): string;

/** Truncate text that exceeds maxLength with an ellipsis */
function truncate(str: string, maxLength: number): string;

/** Format an API Response value */
function apiValueFmt(o: any, format?: FormatInfo | null, attrs?: any): any;
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### useFormatters

```ts
const {
  Formats: typeof Formats
  setDefaultFormats(newFormat: DefaultFormats): void
  getFormatters(): { [k: string]: Function; }
  setFormatters(formatters: { [name: string]: Function; }): void
  formatValue(value: any, format?: FormatInfo | null | undefined, attrs?: any): any
  formatter(format: FormatInfo): Function | null
  dateInputFormat(value: string | Object | Date): string
  currency(val: number, attrs?: any): string
  bytes(val: number, attrs?: any): string
  link(href: string, opt?: { cls?: string | undefined; target?: string | undefined; rel?: string | undefined; } | undefined): string
  linkTel(tel: string, opt?: { cls?: string | undefined; target?: string | undefined; rel?: string | undefined; } | undefined): string
  linkMailTo(email: string, opt?: { subject?: string | undefined; body?: string | undefined; cls?: string | undefined; target?: string | undefined; rel?: string | undefined; } | undefined): string
  icon(url: string, attrs?: any): string
  iconRounded(url: string, attrs?: any): string
  attachment(url: string, attrs?: any): string
  hidden(o: any): string
  time(o: any, attrs?: any): string
  relativeTime(val: string | number | Date, rtf?: RelativeTimeFormat | undefined): string | undefined
  relativeTimeFromDate(d: Date, from?: Date | undefined): string | undefined
  relativeTimeFromMs(elapsedMs: number, rtf?: RelativeTimeFormat | undefined): string | undefined
  enumFlags(value: number, options: any): string
  formatDate(d: string | number | Date, attrs?: any): string
  formatNumber(n: number, attrs?: any): any
  humanifyMs(ms: number): string
  humanifyNumber(n: number): string
  indentJson(o: any, space?: number): string
  prettyJson(o: any): string
  scrub(o: any): any
  truncate(str: string, maxLength: number): string
  apiValueFmt(o: any, format?: FormatInfo | null | undefined, attrs?: any): any
  iconOnError(img: HTMLImageElement, fallbackSrc?: string | undefined): void
} = useFormatters()
```

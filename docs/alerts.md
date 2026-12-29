# Alert Components

## Alert

```vue
<Alert>Default <b>Message</b></Alert>
<Alert type="info">Information <b>Message</b></Alert>
<Alert type="success">Success <b>Message</b></Alert>
<Alert type="warn">Warning <b>Message</b></Alert>
<Alert type="error">Error <b>Message</b></Alert>
```

Show alert message from dynamic HTML string:

```vue
<Alert v-html="message" />

<script>
const message = "Requires <b>Employee</b> Role"
</script>
```

## Alert Success

Show success alert message:

```vue
<AlertSuccess>Order was received</AlertSuccess>
```

## Error Summary

Show failed Summary API Error Message:

```vue
<ErrorSummary :status="{ message:'Requires Employee Role' }" />
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### Alert

```ts
defineProps<{
  type?: "warn" | "info" | "error" | "success"  // default: "warn"
  hideIcon?: boolean
}>()
```

Slots: `#default`

### AlertSuccess

```ts
defineProps<{
  message?: string
}>()
```

Slots: `#default`

### ErrorSummary

```ts
defineProps<{
  status?: ResponseStatus|undefined
  except?: string | string[]
  class?: string
}>()
```

### Loading

```ts
defineProps<{
  imageClass?: string  // default: "w-6 h-6"
}>()
```

Slots: `#default`

### FormLoading

```ts
defineProps<{
  icon?: boolean  // default: true
  text?: string  // default: "loading..."
}>()
```

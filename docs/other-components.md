# Other Components

### SettingsIcons

```ts
defineProps<{
  column: Column
  isOpen: boolean
}>()
```

### FilterViews

```ts
defineProps<{
  definitions?: any[]
  columns?: any[]
}>()
```

### FilterColumn

```ts
defineProps<{
  definitions: AutoQueryConvention[]
  column: Column
  topLeft: { x:number, y:number }
}>()
```

Events:

```ts
defineEmits<{
  (e: 'done'): void
  (e: 'save', settings: ColumnSettings): void
}>()
```

### QueryPrefs

```ts
defineProps<{
  id?: string  // default: 'QueryPrefs'
  columns: MetadataPropertyType[]
  prefs: ApiPrefs
  maxLimit?: number
}>()
```

Events:

```ts
defineEmits<{
  (e: 'done'): void
  (e: 'save', prefs: ApiPrefs): void
}>()
```

### DarkModeToggle

No props.

### ApiKeyDialog

```ts
defineProps<{
  title?: string
  client?: any
}>()
```

Events:

```ts
defineEmits<{
  (e: 'done'): void
  (e: 'save', key: string): void
}>()
```

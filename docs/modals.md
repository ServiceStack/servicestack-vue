# Modal Components

## ModalDialog

Use `<ModalDialog>` component to show any content inside a Modal Dialog:

```vue
<SecondaryButton @click="showDialog=true">Show Modal</SecondaryButton>
<ModalDialog v-if="showDialog" @done="showDialog=false">
  <h3 class="p-8 text-3xl">Hello @servicestack/vue!</h3>
</ModalDialog>
```

## SlideOver

Use `<SlideOver>` to show contents inside an animated slide over:

```vue
<SecondaryButton @click="showSlide=true" class="mt-4">Show Slide</SecondaryButton>
<SlideOver v-if="showSlide" title="The Title" @done="showSlide=false" content-class="relative flex-1">
  <template #subtitle>
    a <b>subtitle</b>
  </template>
  <Alert type="error">Authentication Required</Alert>
  <div class="md:p-4">
    <SecondaryButton>Sign In</SecondaryButton>
  </div>
</SlideOver>
```

As seen in this example we can use **content-class** to customize the inner body contents and the `<template #subtitle>` slot
to include an optional rich HTML subtitle, with all other inner contents is displayed in the SlideOver's body.

### Keyboard

`ModalDialog`, `SlideOver` and the dialogs of other components move focus into the dialog, keep `Tab` inside of it, close the top dialog with `Escape` and return focus to where it was.

### Confirm closing

Use `can-close` to keep a dialog open, e.g. to confirm discarding changes when it's closed with `Escape`, its close button or by clicking outside of it:

```vue
<ModalDialog :can-close="() => !hasChanges" v-if="show" @done="show=false">
```

## SignIn

The `<SignIn>` Component can be used to create an instant Sign Up form based on the [registered Auth Providers](https://docs.servicestack.net/auth/) that handles
Signing In authenticated users into Vue Apps with the [useAuth()](use-auth.md) APIs:

```vue
<SignIn v-if="!user" />
<h3 v-else class="text-2xl my-4">Hello, {{ user.displayName }}</h3>

<script setup>
import { useAuth } from "@servicestack/vue"
const { user } = useAuth()
</script>
```

**Events**

Use `@login` to run custom logic after successful authentication:

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### ModalDialog

```ts
defineProps<{
  id?: string  // default: 'ModalDialog'
  modalClass?: string  // default: css.modal.modalClass
  sizeClass?: string  // default: css.modal.sizeClass
  closeButtonClass?: string  // default: "bg-white dark:bg-black cursor-pointer rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:ring-offset-black"
  configureField?: (field:InputProp) => void
  canClose?: () => boolean  // return false to keep the dialog open, e.g. to confirm discarding changes
}>()
```

Events:

```ts
defineEmits<{
  (e: 'done'): void
}>()
```

Slots: `#createform`, `#default`, `#bottom`

### SlideOver

```ts
defineProps<{
  id?: string  // default: 'SlideOver'
  title?: string
  contentClass?: string  // default: "relative mt-6 flex-1 px-4 sm:px-6"
}>()
```

Events:

```ts
defineEmits<{
  (e: 'done'): void
}>()
```

Slots: `#title`, `#subtitle`, `#default`, `#footer`

### ModalLookup

```ts
defineProps<{
  id?: string  // default: 'ModalLookup'
  refInfo: RefInfo
  skip?: number  // default: 0
  prefs?: ApiPrefs
  selectedColumns?: string[]|string
  allowFiltering?: boolean|null  // default: true
  showPreferences?: boolean|null  // default: true
  showPagingNav?: boolean|null  // default: true
  showPagingInfo?: boolean|null  // default: true
  showResetPreferences?: boolean|null  // default: true
  showFiltersView?: boolean|null  // default: true
  toolbarButtonClass?: string
  canFilter?: (column:string) => boolean
  type?: string|InstanceType<any>|Function
  modelTitle?: string
  newButtonLabel?: string
  configureField?: (field:InputProp) => void
}>()
```

Events:

```ts
defineEmits<{
  (e: 'done', item: any): void
}>()
```

Slots: `#formheader="{ formInstance, apis, type, updateModel }"`, `#formfooter="{ formInstance, apis, type, updateModel }"`

### CloseButton

```ts
defineProps<{
  buttonClass?: string  // default: 'bg-white dark:bg-black'
  title?: string  // default: 'Close'
}>()
```

Events:

```ts
defineEmits<{
  (e: 'close'): void
}>()
```

### ConfirmDelete

No props.

Events:

```ts
defineEmits<{
  (e: 'delete'): void
}>()
```

Slots: `#default`

### SignIn

```ts
defineProps<{
  provider?: string
  title?: string  // default: "Sign In"
  tabs?: boolean|"false"  // default: true
  oauth?: boolean|"false"  // default: true
}>()
```

Events:

```ts
defineEmits<{
  (e: 'login', auth: AuthenticateResponse): void
}>()
```

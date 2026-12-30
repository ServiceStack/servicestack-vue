// Vue Component Type Definitions
import type { Component, StyleValue } from 'vue'
import type { Apis } from '../use/metadata'
import type { 
  ResponseStatus, MetadataOperationType, InputProp, TableStyleOptions, Breakpoint, ApiRequest, MetadataType, 
  InputInfo, AutoQueryConvention, ApiPrefs, GridAllowOptions, GridShowOptions, MetadataPropertyType, 
  ApiResponseType, UploadedFile, ImageInfo, MarkdownInputOptions, RefInfo, FormatInfo, Column, AuthenticateResponse, 
  ColumnSettings
} from '@/types'

// Input Components
export interface TextInputProps {
  status?: ResponseStatus|null
  id: string      
  type?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  modelValue?: string|number
}
export interface TextInputExpose {
  focus(): void
}

export interface TextareaInputProps {
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  modelValue?: string
}

export interface SelectInputProps {
  status?: ResponseStatus
  id: string
  modelValue?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  options?: any
  values?: string[]
  entries?: { key:string, value:string }[]
}

export type EmitsUpdateModelValue<T> = {
  (e: "update:modelValue", value:T): void
}
export type EmitsSuccess = {
  (e:'success', response:any): void
}
export type EmitsSave = {
  (e:'save', response:any): void
}
export type EmitsDelete = {
  (e:'delete', response:any): void
}
export type EmitsError = {
  (e:'error', error:ResponseStatus): void
}
export type EmitsDone = {
  (e:'done'): void
}
export type EmitsClose = {
  (e:'close'): void
}

export interface CheckboxInputProps {
  modelValue?: boolean
  status?: ResponseStatus
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
}
export type CheckboxInputEmits = EmitsUpdateModelValue<boolean>

export interface FileInputProps {
  multiple?: boolean
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  modelValue?: string
  values?:string[]
  files?:UploadedFile[]
}

// Button Components
export interface PrimaryButtonProps { 
  type?: "submit" | "button" | "reset"
  href?: string
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"
}

export interface SecondaryButtonProps { 
  type?: "submit" | "button" | "reset"
  href?: string 
}

export interface OutlineButtonProps { 
  type?: "submit" | "button" | "reset"
  href?: string 
}

// Form Components
export interface AutoFormProps {
    type?: string|InstanceType<any>|Function
    modelValue?: ApiRequest|any
    heading?: string
    subHeading?: string
    showLoading?: boolean
    jsconfig?: string
    formStyle?: "slideOver" | "card"
    metaType?: MetadataType
    configureField?: (field:InputProp) => void
    configureFormLayout?: (field:InputProp[]) => void

    panelClass?: string
    bodyClass?: string
    formClass?: string
    innerFormClass?: string
    headerClass?: string
    buttonsClass?: string
    headingClass?: string
    subHeadingClass?: string
    submitLabel?: string
    allowSubmit?: (model:any) => boolean
}

export type AutoFormEmits = EmitsSuccess & EmitsError & EmitsDone & EmitsUpdateModelValue<any>

export interface AutoFormBaseProps {
  type: string|InstanceType<any>|Function
  formStyle?: "slideOver" | "card"
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  buttonsClass?: string,
  heading?: string
  subHeading?: string
  autosave?: boolean
  showLoading?: boolean,
  showCancel?: boolean
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
}

export interface AutoCreateFormProps extends AutoFormBaseProps {
  // Inherits all AutoFormProps
}
export type AutoCreateFormEmits = EmitsDone & EmitsSave & EmitsError

export interface AutoEditFormProps extends AutoFormBaseProps {
  modelValue: any
  deleteType?: string|InstanceType<any>|Function
}
export type AutoEditFormEmits = EmitsDone & EmitsSave & EmitsDelete & EmitsError


export interface AutoViewFormProps {
  model: any
  apis?: Apis,
  typeName?: string,
  done?: Function,
  formStyle?: "slideOver" | "card"
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  heading?: string
  subHeading?: string
  showLoading?: boolean
  deleteType?: string|InstanceType<any>|Function
}
export type AutoViewFormEmits = EmitsDone & EmitsSave & EmitsDelete & EmitsError

// Additional Input Components
export interface TagInputProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  modelValue?: string|string[]
  delimiters?: string[]
  allowableValues?: string[]
  string?: boolean
  maxVisibleItems?: number
  converter?: (value:any) => string|string[]
}
export type TagInputEmits = EmitsUpdateModelValue<string|string[]>

export interface AutocompleteProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  label?: string
  help?: string
  placeholder?: string
  multiple?: boolean
  required?: boolean
  options?: any[]
  modelValue?: any
  match:(item:any,value:string) => boolean
  viewCount?: number
  pageSize?: number
}
export type AutocompleteEmits = EmitsUpdateModelValue<any[]|any>

export interface ComboboxProps {
    id: string
    modelValue?: any,
    multiple?: boolean,
    options?: any
    values?: string[]
    entries?: { key:string, value:string }[],
}
export type ComboboxEmits = EmitsUpdateModelValue<any[]|any>

export interface ComboboxExpose { 
  toggle(expand:boolean): void
}

export interface DynamicInputProps {
  input: InputProp|InputInfo
  modelValue: ApiRequest
  api: ApiResponseType|null
}
export type DynamicInputEmits = EmitsUpdateModelValue<any>

export interface LookupInputProps {
  id?: string
  status?: ResponseStatus|null
  input: InputProp|InputInfo
  metadataType: MetadataType
  modelValue: any
  label?: string
  labelClass?: string
  help?: string
}
export type LookupInputEmits = EmitsUpdateModelValue<any>

// Grid Components
export interface DataGridProps {
    items: any[]
    id?: string
    ctx?: ReturnType<typeof Apis.createContext>
    type?: string|InstanceType<any>|Function
    tableStyle?: TableStyleOptions
    selectedColumns?:string[]|string
    /** how each column is sorted, for screen readers */
    sortOf?:(column:string)=>"ASC"|"DESC"|null|undefined
    gridClass?: string
    grid2Class?: string
    grid3Class?: string
    grid4Class?: string
    tableClass?: string
    theadClass?: string
    tbodyClass?: string
    theadRowClass?: string
    theadCellClass?: string
    isSelected?:(row:any) => boolean
    headerTitle?:(name:string) => string
    headerTitles?: {[name:string]:string}
    visibleFrom?: {[name:string]:Breakpoint|"never"}
    rowClass?:(model:any,i:number) => string
    rowStyle?:(model:any,i:number) => StyleValue | undefined
}

export interface DataGridEmits {
    (e:"headerSelected", name:string, ev:Event): void
    (e:"rowSelected", item:any, ev:Event): void
}

export interface AutoQueryGridProps {
    filterDefinitions?: AutoQueryConvention[]
    id?: string
    ctx?: ReturnType<typeof Apis.createContext>
    apis?: string|string[]
    type?: string|InstanceType<any>|Function
    prefs?: ApiPrefs

    deny?: string|GridAllowOptions|GridAllowOptions[]
    hide?: string|GridShowOptions|GridShowOptions[]
    
    selectedColumns?:string[]|string
    toolbarButtonClass?: string
    tableStyle?: TableStyleOptions
    gridClass?: string
    grid2Class?: string
    grid3Class?: string
    grid4Class?: string
    tableClass?: string
    theadClass?: string
    tbodyClass?: string
    theadRowClass?: string
    theadCellClass?: string

    headerTitle?:(name:string) => string
    headerTitles?: {[name:string]:string}
    visibleFrom?: {[name:string]:Breakpoint|"never"}
    rowClass?:(model:any,i:number) => string
    rowStyle?:(model:any,i:number) => StyleValue | undefined
    modelTitle?: string
    newButtonLabel?: string

    apiPrefs?: ApiPrefs
    canFilter?:(column:string) => boolean
    disableKeyBindings?:(column:string) => boolean
    configureField?: (field:InputProp) => void
    skip?: number
    create?: boolean
    edit?: string|number
    filters?: any
}
export interface AutoQueryGridEmits {
    (e: "headerSelected", name:string, ev:Event): void
    (e: "rowSelected", item:any, ev:Event): void
    (e: "nav", args:any): void
}

// Modal Components
export interface ModalDialogProps {
  id?: string
  modalClass?: string
  sizeClass?: string
  closeButtonClass?: string
  configureField?: (field:InputProp) => void
  /** return false to keep the dialog open, e.g. to confirm discarding changes */
  canClose?: () => boolean
}
export type ModalDialogEmits = EmitsDone

export interface SlideOverProps {
  id?: string
  title?: string
  contentClass?: string
}
export type SlideOverEmits = EmitsDone

// Navigation Components
export interface BreadcrumbsProps {
  homeHref?: string
  homeLabel?: string
}

export interface BreadcrumbProps {
  href?: string
  title?: string
}

// Utility Components
export interface LoadingProps {
  imageClass?: string
}

export interface IconProps {
  image?: ImageInfo
  svg?: string
  src?: string
  alt?: string
  type?: string
}

export interface AlertProps {
    type?: "warn" | "info" | "error" | "success",
    hideIcon?: boolean
}

export interface AlertSuccessProps {
    message?: string
}

export interface ErrorSummaryProps {
  status?: ResponseStatus|undefined,
  except?: string | string[]
  class?: string
}

// Form Components
export interface AutoFormFieldsProps {
  modelValue: ApiRequest
  type?: string
  metaType?: MetadataType
  api: {error?:ResponseStatus}|null
  formLayout?: InputInfo[]
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  hideSummary?: boolean
  flexClass?: string
  divideClass?: string
  spaceClass?: string
  fieldsetClass?: string
}
export type AutoFormFieldsEmits = EmitsUpdateModelValue<any>

export interface ConfirmDeleteProps {
}
export interface ConfirmDeleteEmits {
  (e:'delete'): void
}

export interface FormLoadingProps {
  icon?: boolean
  text?: string
}

// Format Components
export interface CellFormatProps {
  type: MetadataType,
  propType: MetadataPropertyType,
  modelValue: Object
}

export interface PreviewFormatProps {
  value: any
  format?:FormatInfo
  includeIcon?: boolean
  includeCount?: boolean
  maxFieldLength?: number
  maxNestedFields?: number
  maxNestedFieldLength?: number
}

export interface HtmlFormatProps {
  value?: any,
  depth?: number
  fieldAttrs?: (k:string) => any
  classes?: (type:'object'|'array',tag:'div'|'table'|'thead'|'th'|'tr'|'td',depth:number,cls:string,index?:number) => string
  formatText?: (text:string) => string
}

export interface MarkupFormatProps {
  value: any,
  imageClass?: string
}

export interface MarkupModelProps {
  value: any,
  imageClass?: string
  tableClass?: string
  basicTrClass?: string
  basicThClass?: string
  basicTdClass?: string
  complexTitleTrClass?: string
  complexTitleTdClass?: string
  complexBodyTrClass?: string
  complexBodyTdClass?: string
}

// Additional Components
export interface InputDescriptionProps {
  id: string
  description: string
}

export interface TextLinkProps {
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"
}

export interface NavListProps {
  title?: string
}

export interface NavListItemProps {
  title: string
  href: string
  icon?: ImageInfo
  iconSvg?: string
  iconSrc?: string
  iconAlt?: string
}

export interface SettingsIconsProps {
  column: Column
  isOpen: boolean
}

export interface FilterViewsProps {
  definitions?: any[]
  columns?: any[]
}

export interface FilterColumnProps {
    definitions: AutoQueryConvention[]
    column: Column
    topLeft: { x:number, y:number }
}
export type FilterColumnEmits = EmitsDone & {
  (e:'save', settings:ColumnSettings): () => void
}

export interface QueryPrefsProps {
    id?: string
    columns: MetadataPropertyType[]
    prefs: ApiPrefs
    maxLimit?: number
}
export type QueryPrefsEmits = EmitsDone & {
  (e:'save', prefs:ApiPrefs): () => void
}

export interface EnsureAccessProps {
  invalidAccess?: string
  alertClass?: string
}
export type EnsureAccessEmits = EmitsDone

export interface EnsureAccessDialogProps {
  title?: string
  subtitle?: string
  invalidAccess?: string
  alertClass?: string
}
export type EnsureAccessDialogEmits = EmitsDone

// JSON Schema Components
export type JsonSchema = Record<string, any>

export interface AutoQuerySchemaProps {
  /** the Data Model to load the AutoQuery Schema of, when not using `schema` */
  type?: string
  /** the names of the APIs to use, for a Data Model that has several of the same kind */
  apis?: string|string[]
  /** identifies this grid's saved preferences, for when several use the same Data Model */
  id?: string
  /** the columns to show, in order, e.g. "id,name" or ['id','name'] */
  selectedColumns?: string|string[]
  /** the smallest screen to show a column on, e.g. { cost:'sm' } or { notes:'never' } */
  visibleFrom?: {[name:string]:Breakpoint|"never"}
  /** replaces the titles of columns, e.g. { roomNumber:'Room No' } */
  headerTitles?: {[name:string]:string}
  /** an /auto/{Model}.json document that's already been loaded */
  schema?: JsonSchema|null
  auth?: AuthenticateResponse|null
  client?: any
  take?: number
  /** toolbar buttons to hide, e.g. "downloadCsv,copyApiUrl" */
  hide?: string|string[]
  /** the max width of the create and edit dialog */
  modalSizeClass?: string
  /** the layout of each field in its forms */
  fieldClass?: string
}
export interface AutoQuerySchemaEmits {
  /** after a row is created or updated, e.g. to show a message */
  (e:'save', response:any, info:{ operation:'create'|'update', data:any, row?:any }): void
  /** after a row is deleted, with the row */
  (e:'delete', row:any): void
}

export interface ApiKeyDialogProps {
  title?: string
  client?: any
}
export interface ApiKeyDialogEmits {
  (e: 'done'): void
  (e: 'save', key: string): void
}

export interface ApiFormSchemaProps {
  schema: JsonSchema
  client?: any
  modelValue?: any
  autoExecute?: boolean
  syncUrl?: boolean
  /** the layout of each field */
  fieldClass?: string
}
export interface ApiFormSchemaEmits {
  (e:'update:modelValue', value:any): void
  (e:'success', value:{ json:any, result:any }): void
  (e:'error', value:{ error:any, result:any }): void
  (e:'execute', value:{ request:any, data:any }): void
  (e:'reset'): void
}

export interface JsonSchemaFormProps {
  schema?: JsonSchema|null
  modelValue?: any
  data?: any
  status?: ResponseStatus|null
  readOnly?: boolean
  showTitle?: boolean
  wrapper?: boolean
  validateOn?: 'submit'|'change'
}
export interface JsonSchemaFormEmits {
  (e:'update:modelValue', value:any): void
  (e:'change', value:any): void
}

export interface JsonViewProps {
  value?: any
  depth?: number
}

export interface SchemaGridProps {
  items?: any[]
  schema?: JsonSchema|null
  selectedColumns?: string[]|null
  headerTitles?: Record<string,string>|null
  visibleFrom?: {[name:string]:Breakpoint|"never"}|null
  isSelected?: ((row:any) => boolean)|null
  /** how each column is sorted, for screen readers */
  sortOf?: (column:string) => "ASC"|"DESC"|null|undefined
}
export interface SchemaGridEmits {
  (e:'rowSelected', row:any, ev?:Event): void
  (e:'headerSelected', name:string, ev?:Event): void
}

export interface SchemaLookupProps {
  id: string
  prop: JsonSchema
  model: Record<string,any>
  status?: ResponseStatus|null
  label?: string|null
  help?: string|null
}
export interface SchemaLookupEmits {
  (e:'update:modelValue', model:Record<string,any>): void
}

export interface SchemaQuery {
  filters?: Record<string,any>
  orderBy?: string
  skip?: number
}
export interface SchemaResultsProps {
  schema: JsonSchema
  query?: SchemaQuery|null
  take?: number
  prefsKey?: string|null
  columnOrder?: string[]|null
  visibleFrom?: {[name:string]:Breakpoint|"never"}|null
  headerTitles?: Record<string,string>|null
  selectable?: boolean
  filterDefinitions?: AutoQueryConvention[]
  /** show a link to download all matching rows */
  showDownloadCsv?: boolean
  /** show a button to copy the URL of the API request */
  showCopyApiUrl?: boolean
}
export interface SchemaResultsEmits {
  (e:'update:query', query:SchemaQuery): void
  (e:'rowSelected', row:any, ev?:Event): void
  (e:'loaded', result:{ results:any[], total:number }): void
}

export interface SortableColumnProps {
  name?: string
  alias?: string
}

export interface CloseButtonProps {
  buttonClass?: string
  title?: string
}
export type CloseButtonEmits = EmitsClose

export interface ModalLookupProps {
  id?: string
  refInfo: RefInfo
  skip?: number
  prefs?: ApiPrefs
  selectedColumns?:string[]|string

  allowFiltering?: boolean|null
  showPreferences?: boolean|null
  showPagingNav?: boolean|null
  showPagingInfo?: boolean|null
  showResetPreferences?: boolean|null
  showFiltersView?: boolean|null
  toolbarButtonClass?: string

  canFilter?:(column:string) => boolean

  type?: string|InstanceType<any>|Function
  modelTitle?: string
  newButtonLabel?: string
  configureField?: (field:InputProp) => void
}
export interface ModalLookupEmits {
    // (e: "headerSelected", name:string, ev:Event): void
    (e: "done", item:any): void
}

export interface TabsProps {
    tabs: {[name:string]:Component }
    id?: string
    param?: string
    label?: (tab:string) => string
    selected?: string
    tabClass?: string
    bodyClass?: string
    url?:boolean
    clearQuery?:boolean
}

export interface SignInProps {
  provider?: string
  title?: string
  tabs?: boolean|"false"
  oauth?: boolean|"false"
}
export interface SignInEmits {
  (e:'login', auth:AuthenticateResponse): void
}

export interface MarkdownInputProps {
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  modelValue?: string

  counter?: boolean
  rows?: number
  //rules
  errorMessages?: string[]
  lang?: string
  autoFocus?: boolean
  disabled?: boolean
  helpUrl?: string
  hide?: string|MarkdownInputOptions|MarkdownInputOptions[]
}
export type MarkdownInputEmits = EmitsUpdateModelValue<string> & EmitsClose

export interface SidebarLayoutExpose { 
  show(): void 
  hide(): void 
  toggle(show:boolean): void 
}

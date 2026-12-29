# Types

Types used by the props of several components. All types are in `../dist`, starting from `../dist/index.d.ts`.

```ts
export type FormStyle = "slideOver" | "card"

export type TableStyleOptions = TableStyle|TableStyle[]|string

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl"

export type GridAllowOptions = "filtering" | "queryString" | "queryFilters"

export type GridShowOptions = "toolbar" | "preferences" | "pagingNav" | "pagingInfo" | "downloadCsv" | "refresh" | "copyApiUrl" 
    | "resetPreferences" | "filtersView" | "newItem" | "forms"

export type ApiPrefs = {
    take?: number
    selectedColumns?: string[]    
}

export type Column = {
    name: string
    type: string
    meta: MetadataPropertyType
    settings: ColumnSettings
    fieldName?: string
    headerClass?: string
    cellClass?: string
    title?: string
    format?: string
    visibleFrom?:Breakpoint
}

export type AutoQueryGridDefaults = {
    deny?:GridAllowOptions[]
    hide?:GridShowOptions[]
    toolbarButtonClass?: string
    tableStyle?: TableStyleOptions
    take?:number
    maxFieldLength?: number
}

export type ApiState = {
    unRefs: (o:any) => any
    setRef: ($ref:Ref<any>, $item:any) => void
    setError: ({ message, errorCode, fieldName, errors }: IResponseStatus) => ResponseStatus
    addFieldError: ({ fieldName, message, errorCode }: IResponseError) => void
    loading: Ref<boolean>
    error: Ref<any>
    api: <TResponse>(request: IReturn<TResponse> | ApiRequest, args?: any, method?: string) => Promise<ApiResult<TResponse>>
    apiVoid: (request: IReturnVoid | ApiRequest, args?: any, method?: string) => Promise<ApiResult<EmptyResponse>>
    apiForm: <TResponse>(request: ApiRequest | IReturn<TResponse>, body: FormData, args?: any, method?: string) => Promise<ApiResult<TResponse>>
    apiFormVoid: (request: IReturnVoid | ApiRequest, body: FormData, args?: any, method?: string) => Promise<ApiResult<EmptyResponse>>
    swr: <TResponse>(request:IReturn<TResponse> | ApiRequest, fn:(r:ApiResult<TResponse>) => void, args?: any, method?: string) => Promise<ApiResult<TResponse>>
    swrEffect: <TResponse>(requestFn: () => IReturn<TResponse> | ApiRequest, options?:{ args?:any, method?:string, delayMs?:number }) => Ref<ApiResult<UnwrapRef<TResponse>>>
}

export type AuthenticateResponse = {
    userId?: string
    sessionId?: string
    userName?: string
    displayName?: string
    referrerUrl?: string
    bearerToken?: string
    refreshToken?: string
    profileUrl?: string
    roles?: string[]
    permissions?: string[]
}

export interface UiConfig {
    redirectSignIn?: string
    redirectSignOut?: string
    navigate?: (url:string) => void
    assetsPathResolver?: (src:string) => string
    fallbackPathResolver?: (src:string) => string
    apisResolver?:(type:string|null, metaTypes?:MetadataTypes|null) => AutoQueryApis|null
    apiResolver?:(name:string) => MetadataOperationType|null
    typeResolver?:(name:string,namespace?:string|null) => MetadataType|null
    inputValue?:(type:string,value:any) => string|null
    filterInputClass?:(cls:string, type:string) => string,
    autoQueryGridDefaults?: AutoQueryGridDefaults
    storage?:Storage
    tableIcon?:ImageInfo
    scopeWhitelist?: {[k:string]:Function}
}

export interface UploadedFile {
    fileName?: string
    filePath?: string
    contentType?: string
    contentLength?: number
}

export interface InputProp extends InputInfo {
    prop?: MetadataPropertyType
    op?: MetadataOperationType
}

export interface ResponseStatus {
    errorCode?: string;
    message?: string;
    stackTrace?: string;
    errors?: ResponseError[];
    meta?: {
        [index: string]: string;
    };
}

export interface ResponseError {
    errorCode?: string;
    fieldName?: string;
    message?: string;
    meta?: {
        [index: string]: string;
    };
}

export interface LinkInfo {
    id: string;
    href: string;
    label: string;
    icon: ImageInfo;
    show: string;
    hide: string;
}

export interface InputInfo {
    id: string;
    name?: string;
    type: string;
    value?: string;
    placeholder?: string;
    help?: string;
    label?: string;
    title?: string;
    size?: string;
    pattern?: string;
    readOnly?: boolean;
    required?: boolean;
    disabled?: boolean;
    autocomplete?: string;
    autofocus?: string;
    min?: string;
    max?: string;
    step?: number;
    minLength?: number;
    maxLength?: number;
    accept?: string;
    capture?: string;
    multiple?: boolean;
    allowableValues?: string[];
    allowableEntries?: KeyValuePair<string, string>[];
    options?: string;
    ignore?: boolean;
    css?: FieldCss;
    meta?: {
        [index: string]: string;
    };
}

export interface Pair {
    key: string,
    value?: any
}

export interface KeyValuePair<TKey, TValue> {
    key: TKey;
    value: TValue;
}
```

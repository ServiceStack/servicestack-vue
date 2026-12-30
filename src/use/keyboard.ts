import { onMounted, onUnmounted, watch, type Ref } from 'vue'

interface Dialog {
    el: HTMLElement
    close: () => void
    prev: Element | null
}

/** Open dialogs, the last one is on top */
let dialogs: Dialog[] = []

const isVisible = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'

function focusable(el: HTMLElement) {
    const els = Array.from(el.querySelectorAll<HTMLInputElement>('a[href],button,input,select,textarea,[tabindex],[contenteditable=true]'))
        .filter(e => !e.disabled && e.tabIndex >= 0 && isVisible(e))
    // only one radio button in a group can be tabbed to
    return els.filter(e => e.type !== 'radio' || !e.name || e.checked
        || !els.some(x => x !== e && x.type === 'radio' && x.name === e.name && (x.checked || els.indexOf(x) < els.indexOf(e))))
}

function onDialogKey(e: KeyboardEvent) {
    dialogs = dialogs.filter(x => x.el.isConnected)
    const dialog = dialogs[dialogs.length - 1]
    if (!dialog || e.defaultPrevented || e.isComposing) return
    const active = document.activeElement
    if (e.key === 'Escape') {
        e.preventDefault()
        dialog.close()
    } else if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        const els = focusable(dialog.el)
        const first = els[0] || dialog.el, last = els[els.length - 1] || dialog.el
        const outside = !dialog.el.contains(active)
        const next = e.shiftKey
            ? outside || active === first || active === dialog.el ? last : null
            : outside || active === last ? first : null
        if (next) {
            e.preventDefault()
            next.focus()
        }
    }
}

/**
 * Manages the keyboard for a dialog: moves focus into it, keeps it there and closes it with Escape when it's the top dialog.
 * Returns a function to call when it's closed, which returns focus to `prev`
 */
export function openDialog(el: HTMLElement, close: () => void, prev: Element | null = document.activeElement) {
    const dialog = { el, close, prev }
    if (dialogs.length === 0) document.addEventListener('keydown', onDialogKey)
    // dialogs can be opened after the ones inside of them
    const inner = dialogs.findIndex(x => el.contains(x.el))
    dialogs.splice(inner >= 0 ? inner : dialogs.length, 0, dialog)

    const labelId = el.getAttribute('aria-labelledby')
    const heading = el.querySelector('h1,h2,h3,h4')
    if (heading && !(labelId && document.getElementById(labelId))) {
        heading.id = heading.id || labelId || 'dialog-title'
        el.setAttribute('aria-labelledby', heading.id)
    }
    if (!el.contains(document.activeElement)) {
        let to = el.querySelector<HTMLElement>('[autofocus]')
        if (!to) {
            to = el
            el.setAttribute('tabindex', '-1')
            el.style.outline = 'none'
        }
        to.focus({ preventScroll: true })
    }

    return () => {
        if (!dialogs.includes(dialog)) return
        dialogs = dialogs.filter(x => x !== dialog)
        if (dialogs.length === 0) document.removeEventListener('keydown', onDialogKey)
        const active = document.activeElement
        // don't take focus from where the user has since moved it to
        if (active && active !== document.body && !el.contains(active)) return
        if (prev instanceof HTMLElement && prev.isConnected) prev.focus({ preventScroll: true })
    }
}

/** Calls `close` with Escape when there are no open dialogs, for forms that aren't in one. Returns a function to stop */
export function onEscape(close: () => void) {
    const handler = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !e.defaultPrevented && !dialogs.some(x => x.el.isConnected)) close()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
}

/** Whether a mouse event is from the dialog it's handled in, instead of from another dialog opened inside of it */
export const isSameDialog = (e: { target: EventTarget | null, currentTarget: EventTarget | null }) =>
    (e.target as Element)?.closest('[role=dialog]') === (e.currentTarget as Element)?.closest('[role=dialog]')

/** The horizontal position of a click. Clicks from the keyboard don't have one, so use the center of what was clicked */
export function clickX(e: { detail: number, clientX: number, target: EventTarget | null }) {
    if (e.detail !== 0) return e.clientX
    const rect = (e.target as Element).getBoundingClientRect()
    return rect.x + rect.width / 2
}

/** Selects table rows with Enter */
export function rowKeyDown(e: { key: string, target: EventTarget | null, currentTarget: EventTarget | null, preventDefault: () => void }) {
    if (e.key !== 'Enter' || e.target !== e.currentTarget) return
    e.preventDefault();
    (e.currentTarget as HTMLElement).click()
}

export const ariaSort = (sort?: 'ASC' | 'DESC' | null) => sort === 'ASC' ? 'ascending' : sort === 'DESC' ? 'descending' : undefined

/** Manages the keyboard for the element with role="dialog" in `el` whilst it's shown. Without one, it's only closed with Escape */
export function useDialog(el: Ref<HTMLElement | undefined>, close: () => void, show?: Ref<boolean>) {
    // before anything in the dialog is focused
    const prev = typeof document !== 'undefined' ? document.activeElement : null
    let stop: (() => void) | undefined
    const start = () => { stop = el.value ? openDialog(el.value, close, prev) : onEscape(close) }
    const end = () => { stop?.(); stop = undefined }
    onMounted(start)
    onUnmounted(end)
    if (show) watch(show, () => { if (!show.value) end() })
}

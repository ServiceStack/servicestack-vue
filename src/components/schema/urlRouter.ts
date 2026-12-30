import { computed, onUnmounted, ref } from "vue"

type Query = Record<string, any>

/**
 * Keeps component state in the page's query string without a router, for pages that aren't in an SPA.
 * Returns the only parts of Vue Router that the schema components use
 */
export function useUrlRouter() {
    const search = ref(location.search)
    const sync = () => { search.value = location.search }
    addEventListener('popstate', sync)
    onUnmounted(() => removeEventListener('popstate', sync))

    return {
        route: computed(() => ({ query: Object.fromEntries(new URLSearchParams(search.value)) as Query })),
        push({ query }: { query: Query }) {
            const qs = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString()
            const next = qs ? `?${qs}` : ''
            if (next === location.search) return
            // keep the state that other scripts use to restore the page, e.g. Blazor's enhanced navigation
            history.pushState(history.state, '', location.pathname + next + location.hash)
            sync()
        },
    }
}

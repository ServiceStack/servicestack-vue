<template>
<div>
    <div class="sm:hidden">
        <label :for="id" class="sr-only">Select a tab</label>
        <select :id="id" :name="id" class="block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-black dark:text-gray-100 focus:border-indigo-500 focus:ring-indigo-500" :value="selected" @change="select(($event.target as HTMLSelectElement)?.value)">
            <option :key="tab" v-for="tab in tabNames" :value="tab">{{ label(tab) }}</option>
        </select>
    </div>
    <div class="hidden sm:block">
        <div class="border-b border-gray-200 dark:border-gray-700">
            <nav class="-mb-px flex" role="tablist" aria-label="Tabs" @keydown="keyDown">
            <a v-for="tab in tabNames" :key="tab" href="#" @click.prevent="select(tab)" :style="{ width }"
                :id="`${id}-${tab}`" role="tab" :aria-selected="isSelected(tab)" :aria-controls="isSelected(tab) ? `${id}-panel` : undefined" :tabindex="isSelected(tab) ? 0 : -1"
                :class="[!isSelected(tab) ? 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600 py-4 px-1 text-center border-b-2 font-medium text-sm'
                                          : 'border-indigo-500 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 py-4 px-1 text-center border-b-2 font-medium text-sm', tabClass]">{{ label(tab) }}</a>
            </nav>
        </div>
    </div>
    <div :id="`${id}-panel`" role="tabpanel" :class="bodyClass">
        <component :is="tabs[selected]"></component>
    </div>
</div>
</template>

<script setup lang="ts">
import type { TabsProps } from '@/components/types'
import { humanize, queryString, rightPart } from '@servicestack/client'
import { computed, onMounted, onUnmounted, ref, watch, type Component } from 'vue'
import { pushState } from '@/use/utils'

const props = withDefaults(defineProps<TabsProps>(), {
    id: 'tabs',
    param: 'tab',
    label: (tab:string) => humanize(tab),
    bodyClass: 'p-4',
    url:true,
    clearQuery:false,
})

const tabNames = computed(() =>  Object.keys(props.tabs))
const label = (tab:string) => props.label ? props.label(tab) : humanize(tab)

const id = computed(() => props.id || 'tabs')
const param = computed(() => props.param || 'tab')

const selected = ref()

function select(tab:string) {
    selected.value = tab
    if (props.url) {
        const firstTab = tabNames.value[0]
        pushState({ [param.value]: tab === firstTab ? undefined : tab }, props.clearQuery)
    }
}

function isSelected(tab:string) {
    return selected.value === tab
}

const width = computed(() => `${100 / Object.keys(props.tabs).length}%`)

function selectTab() {
    selected.value = props.selected || tabNames.value[0]
    if (props.url) {
        const search = location.search ? location.search : location.hash.includes('?') ? '?' + rightPart(location.hash,'?') : ''
        let qs = queryString(search)
        const tab = qs[param.value]
        if (tab && tabNames.value.includes(tab)) {
            selected.value = tab
        }
    }
}

function keyDown(e:KeyboardEvent) {
    const move = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!move || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return
    e.preventDefault()
    const next = (tabNames.value.indexOf(selected.value) + move + tabNames.value.length) % tabNames.value.length
    select(tabNames.value[next]!);
    ((e.currentTarget as HTMLElement).children[next] as HTMLElement).focus()
}

const onPopState = () => { if (props.url) selectTab() }
watch(() => props.selected, selectTab)
onMounted(() => {
    selectTab()
    window.addEventListener('popstate', onPopState)
})
onUnmounted(() => window.removeEventListener('popstate', onPopState))

</script>
<template>
<div v-if="items.length" ref="refResults" :class="gridClass">
    <div :class="grid2Class">
        <div :class="grid3Class">
            <div :class="grid4Class">
                <table :class="tableClass">
                    <thead :class="theadClass">
                        <tr :class="theadRowClass">
                            <td v-for="column in visibleColumns" role="columnheader" :aria-sort="ariaSort(sortOf?.(column))"
                                :class="[cellClass(column), theadCellClass, isOpen(column) ? 'text-gray-900 dark:text-gray-50' : 'text-gray-500 dark:text-gray-400']">

                                <div @click="onHeaderSelected($event, column)">
                                    <slot v-if="slots[column+'-header']" :name="column+'-header'" :column="column"></slot>
                                    <slot v-else-if="slotHeader(column)" :name="slotHeader(column)" :column="column"></slot>
                                    <slot v-else-if="slots.header" name="header" :column="column" :label="headerFormat(column)"></slot>
                                    <component v-else :is="canSelectHeader ? 'button' : 'div'" :type="canSelectHeader ? 'button' : undefined" style="text-transform:inherit"
                                         :class="['flex w-full justify-between items-center', canSelectHeader ? 'cursor-pointer' : '']">
                                        <span class="mr-1 select-none">
                                            {{ headerFormat(column) }}
                                        </span>
                                    </component>
                                </div>
                            </td>
                        </tr>
                    </thead>
                    <tbody :class="tbodyClass">
                        <tr v-for="(item,i) in items" :class="getTableRowClass(item,i)" :style="getTableRowStyle(item,i)" @click="onRowSelected($event, i, item)"
                            :tabindex="canSelectRow ? 0 : undefined" @keydown="canSelectRow && rowKeyDown($event)">
                            <td v-for="column in visibleColumns" :class="[cellClass(column), grid.tableCellClass]">
                                <slot v-if="slots[column]" :name="column" v-bind="item"></slot>
                                <slot v-else-if="slotColumn(column)" :name="slotColumn(column)" v-bind="item"></slot>
                                <CellFormat v-else-if="columnProp(column)" :type="metaType!" :propType="columnProp(column)" :modelValue="item" />
                                <PreviewFormat v-else :value="mapGet(item,column)" :format="columnFormat(column)" :modelValue="item" />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })

import type { Breakpoint, FormatInfo, MetadataPropertyType } from '@/types'
import type { DataGridProps, DataGridEmits } from '@/components/types'

import { grid } from './css'
import { computed, getCurrentInstance, ref, useSlots, type Slots } from 'vue'
import { humanify, map, uniqueKeys, mapGet } from '@servicestack/client'
import { typeOf, typeProperties } from '@/use/metadata'
import { getTypeName } from '@/use/utils'
import { ariaSort, rowKeyDown } from '@/use/keyboard'

const props = withDefaults(defineProps<DataGridProps>(), {
    id: 'DataGrid',
    items: () => [],
    tableStyle: "stripedRows",
})

const emit = defineEmits<DataGridEmits>()

const refResults = ref<HTMLDivElement|null>()
const showFilters = ref<string|null>(null)
const isOpen = (column:string) => showFilters.value === column

const slots:Slots = useSlots()
const slotKeys = Object.keys(slots) as string[]
const slotKeysLower = slotKeys.map(x => x.toLowerCase())
const hasSlotName = (name:string) => slotKeysLower.includes(name.toLowerCase())
const slotHeader = (column:string) => slotKeys.find(x => x.toLowerCase() == column.toLowerCase()+'-header')
const slotColumn = (column:string) => slotKeys.find(x => x.toLowerCase() == column.toLowerCase())
const columnSlots = computed(() => uniqueKeys(props.items).filter(k => hasSlotName(k) || hasSlotName(k+'-header')))

const typeName = computed(() => props.ctx?.dataModelName || getTypeName(props.type))
const metaType = computed(() => props.ctx?.dataModel || typeOf(typeName.value))
const typeProps = computed(() => props.ctx?.dataModelProps || typeProperties(metaType.value))

function headerFormat(column:string) {
    const title = props.headerTitles && mapGet(props.headerTitles,column) || column
    return props.headerTitle
        ? props.headerTitle(title)
        : humanify(title)
}

function columnProp(column:string) {
    const columnLower = column.toLowerCase()
    return typeProps.value.find(x => x.name.toLowerCase() == columnLower)
}

function columnFormat(column:string) {
    const prop = columnProp(column)
    if (prop?.format)
        return prop.format
    if (prop?.type == 'TimeSpan' || prop?.type == 'TimeOnly')
        return { method:'time' }
    return null
}

const cellBreakpoints = {
    xs:'xs:table-cell',
    sm:'sm:table-cell',
    md:'md:table-cell',
    lg:'lg:table-cell',
    xl:'xl:table-cell',
    '2xl':'2xl:table-cell',
    never:'',
}
function cellClass(column:string) {
    const breakpoint = props.visibleFrom && mapGet(props.visibleFrom,column) as Breakpoint
    return breakpoint && map(cellBreakpoints[breakpoint], cls => `hidden ${cls}`)
}

const gridClass = computed(() => props.gridClass ?? grid.getGridClass(props.tableStyle))
const grid2Class = computed(() => props.grid2Class ?? grid.getGrid2Class(props.tableStyle))
const grid3Class = computed(() => props.grid3Class ?? grid.getGrid3Class(props.tableStyle))
const grid4Class = computed(() => props.grid4Class ?? grid.getGrid4Class(props.tableStyle))
const tableClass = computed(() => props.tableClass ?? grid.getTableClass(props.tableStyle))
const tbodyClass = computed(() => props.tbodyClass ?? grid.getTbodyClass(props.tbodyClass))
const theadClass = computed(() => props.theadClass ?? grid.getTheadClass(props.tableStyle))
const theadRowClass = computed(() => props.theadRowClass ?? grid.getTheadRowClass(props.tableStyle))
const theadCellClass = computed(() => props.theadCellClass ?? grid.getTheadCellClass(props.tableStyle))

function getTableRowClass(item:any, i:number) {
    return props.rowClass
        ? props.rowClass(item, i)
        : grid.getTableRowClass(props.tableStyle, i, props.isSelected && props.isSelected(item) ? true : false, props.isSelected != null)
}
function getTableRowStyle(item:any, i:number) {
    return props.rowStyle
        ? props.rowStyle(item,i)
        : undefined
}

const visibleColumns = computed(() => {
    const ret = (typeof props.selectedColumns == 'string' ? props.selectedColumns.split(',') : props.selectedColumns) ||
        (columnSlots.value.length > 0 ? columnSlots.value : uniqueKeys(props.items))

    const formatMap = typeProps.value.reduce((acc:{[k:string]:FormatInfo|undefined},x:MetadataPropertyType) =>
        { acc[x.name!.toLowerCase()] = x.format; return acc }, {})
    return ret.filter(x => formatMap[x.toLowerCase()]?.method != 'hidden')
})

// only use the keyboard for what the parent handles
const listeners = getCurrentInstance()?.vnode.props
const canSelectHeader = !!listeners?.onHeaderSelected
const canSelectRow = !!listeners?.onRowSelected

function onHeaderSelected(e:Event, column:string) {
    emit('headerSelected', column, e)
}

function onRowSelected(e:Event, i:number, row:any) {
    emit('rowSelected', row, e)
}
</script>
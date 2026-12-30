<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { Timeline } from '@palmui/vue-feedback'
import TreeView from '../ui/TreeView.vue'
import './lazyTreeDemo.css'
import type { TimelineVariant } from '../ui/timeline.types'
import type { TreeSelectionMode } from '../ui/tree-view.types'
import { timelineExample, timelineExampleLabels, treeDemoNodes, createTreeDemoLoader, treeExampleLabels } from './structureExample'
import type { PlaygroundValues } from './types'

const { id, values } = defineProps<{ id: string; values: PlaygroundValues }>()
const { language, t } = useGalleryPreferences()
const timeline = computed(() => values.empty ? [] : timelineExample(t))
const tree = computed(() => treeDemoNodes(values, t))
const loader = computed(() => values.lazyLoad === true ? createTreeDemoLoader(t) : undefined)
</script>

<template>
  <Timeline v-if="id === 'timeline'" class="timeline-preview" :items="timeline" :variant="values.variant as TimelineVariant"
    :group-by-day="values.groupByDay === true" :sticky-days="values.stickyDays === true"
    :time-position="values.timePosition === 'side' ? 'side' : 'inline'" :loading="values.loading === true"
    :locale="language" :labels="timelineExampleLabels(t)" />
  <TreeView v-else class="tree-view-preview" :class="{ 'lazy-tree-demo': !!loader }" :items="tree" :label="t(String(values.label))"
    :selection-mode="values.selectionMode as TreeSelectionMode" :searchable="values.searchable === true"
    :load-children="loader" :virtual="values.virtualized === true ? { height: 320 } : undefined"
    :labels="treeExampleLabels(t)" />
</template>

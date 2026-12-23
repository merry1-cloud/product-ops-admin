<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { init, use } from 'echarts/core'
import { BarChart, PieChart } from 'echarts/charts'
import { AriaComponent, GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

use([BarChart, PieChart, AriaComponent, GridComponent, TooltipComponent, CanvasRenderer])

const props = defineProps({ option: { type: Object, required: true }, label: { type: String, required: true } })
const host = ref(null)
let chart
let observer

onMounted(() => {
  chart = init(host.value)
  chart.setOption(props.option)
  observer = new ResizeObserver(() => chart.resize())
  observer.observe(host.value)
})

watch(() => props.option, (option) => chart?.setOption(option, { notMerge: true }))
onBeforeUnmount(() => {
  observer?.disconnect()
  chart?.dispose()
})
</script>

<template><div ref="host" class="chart" role="img" :aria-label="label"></div></template>


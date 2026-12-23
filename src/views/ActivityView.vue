<script setup>
import { computed, ref } from 'vue'
import { ElTable, ElTableColumn, ElPagination } from 'element-plus'
import PageHeader from '../components/PageHeader.vue'
import { formatDate } from '../domain/catalog.js'
import { useCatalog } from '../stores/catalog.js'

const catalog = useCatalog()
const page = ref(1)
const pageSize = 12
const visible = computed(() => catalog.events.slice((page.value - 1) * pageSize, page.value * pageSize))
</script>

<template>
  <PageHeader title="操作记录" description="追踪当前浏览器中的商品维护操作，最多保留最近 200 条。" />
  <section class="panel">
    <div class="section-heading padded"><h2>操作明细</h2><span class="muted">共 {{ catalog.events.length }} 条</span></div>
    <ElTable :data="visible" row-key="id" empty-text="暂无操作记录，修改商品后会在这里显示">
      <ElTableColumn label="操作时间" width="190"><template #default="{ row }">{{ formatDate(row.at) }}</template></ElTableColumn>
      <ElTableColumn label="操作类型" prop="action" width="132" />
      <ElTableColumn label="变更内容" prop="detail" min-width="270" />
    </ElTable>
    <div v-if="catalog.events.length > pageSize" class="pagination">
      <ElPagination v-model:current-page="page" :page-size="pageSize" :total="catalog.events.length" background layout="prev, pager, next" />
    </div>
  </section>
</template>


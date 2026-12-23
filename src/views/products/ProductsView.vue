<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElButton, ElInput, ElMessage, ElMessageBox, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn } from 'element-plus'
import PageHeader from '../../components/PageHeader.vue'
import ProductStatus from '../../components/ProductStatus.vue'
import ProductEditor from './ProductEditor.vue'
import { categories, formatDate, formatPrice, isLow, statusLabels } from '../../domain/catalog.js'
import { useCatalog } from '../../stores/catalog.js'

const catalog = useCatalog()
const route = useRoute()
const router = useRouter()
const keyword = ref('')
const category = ref('')
const status = ref('')
const page = ref(1)
const pageSize = ref(8)
const table = ref(null)
const selected = ref([])
const editorOpen = ref(false)
const editing = ref(undefined)
const busy = ref(false)
const stockFilter = computed(() => route.query.stock === 'low')
const filtered = computed(() => {
  const term = keyword.value.trim().toLowerCase()
  return catalog.products.filter((product) =>
    (!term || product.name.toLowerCase().includes(term) || product.sku.toLowerCase().includes(term)) &&
    (!category.value || product.category === category.value) &&
    (!status.value || product.status === status.value) &&
    (!stockFilter.value || isLow(product)))
})
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))

watch([keyword, category, status, pageSize, stockFilter], () => { page.value = 1 })
watch([page, visible], () => {
  table.value?.clearSelection()
  selected.value = []
})
watch(() => filtered.value.length, (count) => {
  page.value = Math.min(page.value, Math.max(1, Math.ceil(count / pageSize.value)))
})
watch(() => route.query.create, (create) => {
  if (create === '1') openEditor()
}, { immediate: true })

function openEditor(product) {
  editing.value = product
  editorOpen.value = true
}

function closeEditor() {
  editorOpen.value = false
  if (route.query.create === '1') {
    const query = { ...route.query }
    delete query.create
    void router.replace({ query })
  }
}

function saved() {
  closeEditor()
  ElMessage.success('商品已保存')
}

function reset() {
  keyword.value = ''
  category.value = ''
  status.value = ''
  if (stockFilter.value) {
    const query = { ...route.query }
    delete query.stock
    void router.replace({ query })
  }
}

async function confirmChange(message, title, operation) {
  if (busy.value) return
  busy.value = true
  try {
    await ElMessageBox.confirm(message, title, {
      confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning',
    })
    ElMessage.success(operation())
  } catch (error) {
    if (error instanceof Error) ElMessage.error(error.message)
  } finally {
    busy.value = false
  }
}

function changeStatus(rows, nextStatus) {
  const ids = rows.map((product) => product.id)
  const label = nextStatus === 'active' ? '上架' : '下架'
  return confirmChange('确认' + label + '选中的 ' + ids.length + ' 件商品？', '商品' + label, () => {
    const count = catalog.setStatus(ids, nextStatus)
    return count ? '已' + label + ' ' + count + ' 件商品' : '所选商品已处于目标状态'
  })
}

function remove(product) {
  return confirmChange('确认删除「' + product.name + '」？删除后无法恢复。', '删除商品', () => {
    catalog.remove(product.id)
    return '商品已删除'
  })
}
</script>

<template>
  <PageHeader title="商品管理" description="按名称或 SKU 查找商品，维护价格、库存和售卖状态。">
    <ElButton type="primary" @click="openEditor()">＋ 新增商品</ElButton>
  </PageHeader>
  <section class="panel">
    <div class="filter-bar">
      <ElInput v-model="keyword" clearable aria-label="搜索商品" placeholder="搜索商品名称或 SKU" class="search-control" />
      <ElSelect v-model="category" clearable aria-label="商品类目" placeholder="全部类目" class="filter-control">
        <ElOption v-for="item in categories" :key="item" :label="item" :value="item" />
      </ElSelect>
      <ElSelect v-model="status" clearable aria-label="售卖状态" placeholder="全部状态" class="filter-control">
        <ElOption v-for="(label, value) in statusLabels" :key="value" :label="label" :value="value" />
      </ElSelect>
      <span v-if="stockFilter" class="stock-flag">仅库存预警</span>
      <ElButton @click="reset">重置</ElButton>
    </div>
    <div class="table-actions">
      <div><strong>商品列表</strong> <span class="muted">共 {{ filtered.length }} 件</span></div>
      <div class="batch-actions">
        <span v-if="selected.length" class="muted">已选 {{ selected.length }} 件</span>
        <ElButton :disabled="!selected.length || busy" @click="changeStatus(selected, 'active')">批量上架</ElButton>
        <ElButton :disabled="!selected.length || busy" @click="changeStatus(selected, 'inactive')">批量下架</ElButton>
      </div>
    </div>
    <ElTable ref="table" :data="visible" row-key="id" empty-text="没有符合条件的商品" @selection-change="selected = $event">
      <ElTableColumn type="selection" width="48" />
      <ElTableColumn label="商品" min-width="190">
        <template #default="{ row }"><strong>{{ row.name }}</strong><small class="table-subtitle">{{ row.sku }}</small></template>
      </ElTableColumn>
      <ElTableColumn prop="category" label="类目" width="106" />
      <ElTableColumn label="售价" width="104"><template #default="{ row }">{{ formatPrice(row.priceCents) }}</template></ElTableColumn>
      <ElTableColumn label="库存" width="94">
        <template #default="{ row }"><span :class="{ 'stock-flag': isLow(row) }">{{ row.stock }}</span></template>
      </ElTableColumn>
      <ElTableColumn label="状态" width="106"><template #default="{ row }"><ProductStatus :status="row.status" /></template></ElTableColumn>
      <ElTableColumn label="更新时间" min-width="150"><template #default="{ row }">{{ formatDate(row.updatedAt) }}</template></ElTableColumn>
      <ElTableColumn label="操作" width="184">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openEditor(row)">编辑</ElButton>
          <ElButton link type="primary" :disabled="busy" @click="changeStatus([row], row.status === 'active' ? 'inactive' : 'active')">
            {{ row.status === 'active' ? '下架' : '上架' }}
          </ElButton>
          <ElButton link type="danger" :disabled="row.status === 'active' || busy" title="仅已下架商品可删除" @click="remove(row)">删除</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
    <div class="pagination">
      <ElPagination v-model:current-page="page" v-model:page-size="pageSize" background
        :page-sizes="[8, 16, 32]" :total="filtered.length" :pager-count="5" layout="sizes, prev, pager, next" />
    </div>
  </section>
  <ProductEditor v-if="editorOpen" :product="editing" @close="closeEditor" @saved="saved" />
</template>


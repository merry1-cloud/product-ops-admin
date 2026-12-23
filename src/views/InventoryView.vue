<script setup>
import { computed, ref } from 'vue'
import { ElButton, ElDialog, ElForm, ElFormItem, ElInputNumber, ElMessage, ElTable, ElTableColumn } from 'element-plus'
import PageHeader from '../components/PageHeader.vue'
import { useCatalog } from '../stores/catalog.js'

const catalog = useCatalog()
const alerts = computed(() => [...catalog.lowProducts].sort((a, b) => a.stock - b.stock))
const target = ref(null)
const stock = ref(0)
const error = ref('')

function edit(product) {
  target.value = product
  stock.value = product.stock
  error.value = ''
}

function submit() {
  try {
    catalog.adjustStock(target.value.id, stock.value)
    ElMessage.success('库存已保存')
    target.value = null
  } catch (failure) {
    error.value = failure.message
  }
}
</script>

<template>
  <PageHeader title="库存预警" description="当库存小于或等于商品预警阈值时，商品会出现在这里。">
    <RouterLink class="button" :to="{ name: 'products', query: { stock: 'low' } }">在商品列表中查看</RouterLink>
  </PageHeader>
  <section class="panel">
    <div class="section-heading padded"><h2>待处理商品</h2><span class="stock-flag">{{ alerts.length }} 款预警</span></div>
    <ElTable :data="alerts" row-key="id" empty-text="当前没有库存预警">
      <ElTableColumn label="商品" min-width="190">
        <template #default="{ row }"><strong>{{ row.name }}</strong><small class="table-subtitle">{{ row.sku }}</small></template>
      </ElTableColumn>
      <ElTableColumn label="类目" prop="category" width="112" />
      <ElTableColumn label="当前库存" width="108">
        <template #default="{ row }"><span class="stock-flag">{{ row.stock }} 件</span></template>
      </ElTableColumn>
      <ElTableColumn label="预警阈值" prop="threshold" width="102" />
      <ElTableColumn label="库存风险" width="110">
        <template #default="{ row }">{{ row.stock === 0 ? '已缺货' : '库存偏低' }}</template>
      </ElTableColumn>
      <ElTableColumn label="操作" min-width="110">
        <template #default="{ row }"><ElButton link type="primary" @click="edit(row)">调整库存</ElButton></template>
      </ElTableColumn>
    </ElTable>
  </section>
  <ElDialog v-if="target" :model-value="true" title="调整库存" width="min(460px, 94vw)" :close-on-click-modal="false" @close="target = null">
    <p class="muted">{{ target.name }} · {{ target.sku }}，预警阈值 {{ target.threshold }} 件</p>
    <ElForm label-position="top" novalidate @submit.prevent="submit">
      <ElFormItem label="调整后库存" required><ElInputNumber v-model="stock" :min="0" :max="999999" :precision="0" /></ElFormItem>
      <p v-if="error" role="alert" class="form-error">{{ error }}</p>
      <div class="dialog-actions"><ElButton @click="target = null">取消</ElButton><ElButton type="primary" native-type="submit">保存库存</ElButton></div>
    </ElForm>
  </ElDialog>
</template>


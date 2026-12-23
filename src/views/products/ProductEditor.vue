<script setup>
import { reactive, ref } from 'vue'
import { ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElInputNumber, ElOption, ElSelect } from 'element-plus'
import { categories, statusLabels } from '../../domain/catalog.js'
import { useCatalog } from '../../stores/catalog.js'

const props = defineProps({ product: Object })
const emit = defineEmits(['close', 'saved'])
const catalog = useCatalog()
const error = ref('')
const form = reactive({
  name: props.product?.name ?? '',
  sku: props.product?.sku ?? '',
  category: props.product?.category ?? '',
  price: props.product ? props.product.priceCents / 100 : undefined,
  stock: props.product?.stock ?? 0,
  threshold: props.product?.threshold ?? 10,
  status: props.product?.status ?? 'inactive',
})

function submit() {
  error.value = ''
  try {
    const priceCents = typeof form.price === 'number' ? Math.round(form.price * 100) : NaN
    catalog.save({ ...form, priceCents }, props.product?.id)
    emit('saved')
  } catch (failure) {
    error.value = failure.message
  }
}
</script>

<template>
  <ElDialog :model-value="true" :title="product ? '编辑商品' : '新增商品'" width="min(560px, 94vw)"
    :close-on-click-modal="false" @close="emit('close')">
    <ElForm label-position="top" :model="form" novalidate @submit.prevent="submit">
      <div class="editor-grid">
        <ElFormItem class="span-two" label="商品名称" required><ElInput v-model="form.name" maxlength="60" placeholder="输入商品名称" /></ElFormItem>
        <ElFormItem label="SKU" required><ElInput v-model="form.sku" maxlength="24" placeholder="例如 SP-1020" /></ElFormItem>
        <ElFormItem label="商品类目" required>
          <ElSelect v-model="form.category" placeholder="请选择">
            <ElOption v-for="category in categories" :key="category" :label="category" :value="category" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="售价（元）" required><ElInputNumber v-model="form.price" :min="0.01" :max="999999.99" :precision="2" :step="1" /></ElFormItem>
        <ElFormItem label="售卖状态" required>
          <ElSelect v-model="form.status">
            <ElOption v-for="(label, value) in statusLabels" :key="value" :label="label" :value="value" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="库存数量" required><ElInputNumber v-model="form.stock" :min="0" :max="999999" :precision="0" /></ElFormItem>
        <ElFormItem label="预警阈值" required><ElInputNumber v-model="form.threshold" :min="0" :max="999999" :precision="0" /></ElFormItem>
      </div>
      <p v-if="error" role="alert" class="form-error">{{ error }}</p>
      <div class="dialog-actions">
        <ElButton @click="emit('close')">取消</ElButton>
        <ElButton type="primary" native-type="submit">保存商品</ElButton>
      </div>
    </ElForm>
  </ElDialog>
</template>


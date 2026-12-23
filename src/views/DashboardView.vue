<script setup>
import { computed } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import OpsChart from '../components/OpsChart.vue'
import ProductStatus from '../components/ProductStatus.vue'
import { categories, formatDate, formatPrice } from '../domain/catalog.js'
import { useCatalog } from '../stores/catalog.js'

const catalog = useCatalog()
const metrics = computed(() => [
  { label: '商品总数', value: catalog.products.length, unit: '款', icon: '▤', color: 'teal', note: '全部类目商品' },
  { label: '在售商品', value: catalog.activeCount, unit: '款', icon: '↗', color: 'blue', note: '当前已上架' },
  { label: '库存总量', value: catalog.stockTotal, unit: '件', icon: '◇', color: 'violet', note: '当前可维护库存' },
  { label: '库存预警', value: catalog.lowProducts.length, unit: '款', icon: '!', color: 'amber', note: '库存达到预警阈值', to: 'inventory' },
])
const categoryStock = computed(() => categories.map((category) => catalog.products
  .filter((product) => product.category === category)
  .reduce((total, product) => total + product.stock, 0)))
const bar = computed(() => ({
  aria: { enabled: true },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  grid: { left: 44, right: 14, top: 16, bottom: 34 },
  xAxis: { type: 'category', data: categories, axisTick: { show: false },
    axisLine: { lineStyle: { color: '#e4ebee' } }, axisLabel: { color: '#5d6f7a', interval: 0 } },
  yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#5d6f7a' },
    splitLine: { lineStyle: { color: '#edf2f4', type: 'dashed' } } },
  series: [{ name: '库存件数', type: 'bar', data: categoryStock.value, barMaxWidth: 46,
    itemStyle: { color: '#238a7c', borderRadius: [5, 5, 0, 0] } }],
}))
const inactiveCount = computed(() => catalog.products.length - catalog.activeCount)
const pie = computed(() => ({
  aria: { enabled: true },
  tooltip: { trigger: 'item' },
  color: ['#238a7c', '#dce8ec'],
  series: [{ type: 'pie', radius: ['63%', '84%'], center: ['50%', '50%'],
    stillShowZeroSum: false, label: { show: false }, itemStyle: { borderColor: '#fff', borderWidth: 3 },
    data: [{ name: '已上架', value: catalog.activeCount }, { name: '已下架', value: inactiveCount.value }] }],
}))
const recent = computed(() => [...catalog.products]
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5))
</script>

<template>
  <PageHeader title="运营总览" description="查看商品分布、在售状态和库存风险。">
    <RouterLink class="button primary" :to="{ name: 'products', query: { create: '1' } }">＋ 新增商品</RouterLink>
  </PageHeader>
  <div class="metrics">
    <article v-for="metric in metrics" :key="metric.label" class="panel metric">
      <div class="metric-top"><span>{{ metric.label }}</span><span class="metric-icon" :class="metric.color" aria-hidden="true">{{ metric.icon }}</span></div>
      <div class="metric-value">{{ metric.value.toLocaleString('zh-CN') }} <small>{{ metric.unit }}</small></div>
      <RouterLink v-if="metric.to" :to="{ name: metric.to }" class="text-link">{{ metric.note }} →</RouterLink>
      <span v-else class="muted">{{ metric.note }}</span>
    </article>
  </div>
  <div class="dashboard-grid">
    <section class="panel chart-panel">
      <h2>类目库存</h2><p class="muted">按商品类目汇总当前库存件数</p>
      <OpsChart :option="bar" label="各类目库存柱状图" />
    </section>
    <section class="panel chart-panel">
      <h2>售卖状态</h2><p class="muted">当前商品的上下架分布</p>
      <div v-if="catalog.products.length" class="donut">
        <OpsChart :option="pie" label="商品上下架占比环形图" />
        <div class="donut-total"><strong>{{ catalog.products.length }}</strong><span>商品总数</span></div>
      </div>
      <div v-else class="chart chart-empty">暂无商品</div>
      <div class="legend"><span><i></i> 已上架 <strong>{{ catalog.activeCount }}</strong></span><span><i></i> 已下架 <strong>{{ inactiveCount }}</strong></span></div>
    </section>
  </div>
  <section class="panel recent-panel">
    <div class="section-heading"><h2>最近更新的商品</h2><RouterLink class="text-link" :to="{ name: 'products' }">查看全部 →</RouterLink></div>
    <div class="table-scroll">
      <table class="simple-table">
        <thead><tr><th>商品</th><th>类目</th><th>售价</th><th>状态</th><th>更新时间</th></tr></thead>
        <tbody>
          <tr v-for="product in recent" :key="product.id">
            <td><strong>{{ product.name }}</strong><small>{{ product.sku }}</small></td>
            <td>{{ product.category }}</td><td>{{ formatPrice(product.priceCents) }}</td>
            <td><ProductStatus :status="product.status" /></td><td>{{ formatDate(product.updatedAt) }}</td>
          </tr>
          <tr v-if="!recent.length"><td colspan="5" class="empty-cell">暂无商品</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>


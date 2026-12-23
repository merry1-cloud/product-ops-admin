export const categories = ['数码配件', '智能家居', '办公设备', '生活电器']
export const statusLabels = { active: '已上架', inactive: '已下架' }
export const isLow = (product) => product.stock <= product.threshold

const rows = [
  ['无线降噪耳机 Pro', 0, 599, 134, 15],
  ['桌面空气净化器', 3, 299, 8, 12],
  ['机械键盘 K87', 2, 329, 76, 15],
  ['智能氛围灯', 1, 129, 112, 20],
  ['磁吸无线充电座', 0, 159, 0, 10],
  ['多口 GaN 充电器', 0, 189, 82, 15],
  ['人体工学鼠标', 2, 199, 49, 10],
  ['智能温湿度计', 1, 69, 61, 12],
  ['便携蒸汽挂烫机', 3, 259, 15, 12],
  ['铝合金笔记本支架', 2, 119, 6, 10],
  ['智能插座 Mini', 1, 79, 85, 10],
  ['高速吹风机', 3, 399, 23, 10],
  ['USB-C 扩展坞', 0, 229, 47, 10],
  ['静音桌面风扇', 3, 149, 31, 10],
]

export function seedCatalog() {
  const now = Date.now()
  return {
    products: rows.map(([name, category, price, stock, threshold], index) => ({
      id: 'sample-' + index,
      sku: 'SP-' + (1001 + index),
      name,
      category: categories[category],
      priceCents: price * 100,
      stock,
      threshold,
      status: index % 5 === 4 ? 'inactive' : 'active',
      updatedAt: new Date(now - index * 3600000).toISOString(),
    })),
    events: [],
  }
}

export function normalizeProduct(input) {
  const name = String(input.name ?? '').trim()
  const sku = String(input.sku ?? '').trim().toUpperCase()
  if (!name || name.length > 60) throw new Error('商品名称须为 1–60 个字符')
  if (!/^[A-Z0-9-]{2,24}$/.test(sku)) throw new Error('SKU 须为 2–24 位字母、数字或连字符')
  if (!categories.includes(input.category)) throw new Error('请选择商品类目')
  if (!Object.hasOwn(statusLabels, input.status)) throw new Error('请选择有效的上架状态')
  if (!Number.isSafeInteger(input.priceCents) || input.priceCents < 1 || input.priceCents > 99999999) {
    throw new Error('价格范围为 0.01–999999.99 元')
  }
  for (const field of ['stock', 'threshold']) {
    if (!Number.isInteger(input[field]) || input[field] < 0 || input[field] > 999999) {
      throw new Error('库存和预警阈值须为 0–999999 的整数')
    }
  }
  return { name, sku, category: input.category, status: input.status,
    priceCents: input.priceCents, stock: input.stock, threshold: input.threshold }
}

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
const date = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })
export const formatPrice = (cents) => currency.format(cents / 100)
export const formatDate = (iso) => date.format(new Date(iso))


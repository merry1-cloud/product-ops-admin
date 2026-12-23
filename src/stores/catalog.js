import { defineStore } from 'pinia'
import { isLow, normalizeProduct, seedCatalog, statusLabels } from '../domain/catalog.js'

const key = 'product-ops.catalog.v1'

function loadCatalog() {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return { data: seedCatalog(), loadWarning: '' }
    const data = JSON.parse(raw)
    if (!Array.isArray(data.products) || !Array.isArray(data.events)) throw new Error()
    for (const product of data.products) {
      normalizeProduct(product)
      if (typeof product.id !== 'string' || !Number.isFinite(Date.parse(product.updatedAt))) throw new Error()
    }
    for (const event of data.events) {
      if (typeof event.id !== 'string' || typeof event.action !== 'string' ||
          typeof event.detail !== 'string' || !Number.isFinite(Date.parse(event.at))) throw new Error()
    }
    return { data, loadWarning: '' }
  } catch {
    return { data: seedCatalog(), loadWarning: '读取本地数据失败，已载入演示数据。' }
  }
}

export const useCatalog = defineStore('catalog', {
  state: loadCatalog,
  getters: {
    products: (state) => state.data.products,
    events: (state) => state.data.events,
    activeCount: (state) => state.data.products.filter((product) => product.status === 'active').length,
    lowProducts: (state) => state.data.products.filter(isLow),
    stockTotal: (state) => state.data.products.reduce((total, product) => total + product.stock, 0),
  },
  actions: {
    commit(products, action, detail, at = new Date().toISOString()) {
      const event = { id: crypto.randomUUID(), action, detail, at }
      const data = { products, events: [event, ...this.events].slice(0, 200) }
      try {
        localStorage.setItem(key, JSON.stringify(data))
      } catch {
        throw new Error('保存失败，请检查浏览器的本地存储权限或剩余空间。')
      }
      this.data = data
      this.loadWarning = ''
    },
    save(input, id) {
      const fields = normalizeProduct(input)
      const current = this.products.find((product) => product.id === id)
      if (id && !current) throw new Error('商品已不存在')
      if (this.products.some((product) => product.sku === fields.sku && product.id !== id)) {
        throw new Error('SKU 已存在')
      }
      const at = new Date().toISOString()
      const product = { ...fields, id: id ?? crypto.randomUUID(), updatedAt: at }
      const products = current
        ? this.products.map((item) => item.id === id ? product : item)
        : [product, ...this.products]
      this.commit(products, current ? '编辑商品' : '新增商品', product.name + ' · ' + product.sku, at)
    },
    setStatus(ids, status) {
      if (!Object.hasOwn(statusLabels, status)) throw new Error('无效的商品状态')
      const selected = new Set(ids)
      const changed = this.products.filter((product) => selected.has(product.id) && product.status !== status)
      if (!changed.length) return 0
      const changedIds = new Set(changed.map((product) => product.id))
      const at = new Date().toISOString()
      const products = this.products.map((product) => changedIds.has(product.id)
        ? { ...product, status, updatedAt: at }
        : product)
      this.commit(products, status === 'active' ? '商品上架' : '商品下架',
        changed.length + ' 件 · ' + changed.map((product) => product.sku).join('、'), at)
      return changed.length
    },
    adjustStock(id, stock) {
      const current = this.products.find((product) => product.id === id)
      if (!current) throw new Error('商品已不存在')
      normalizeProduct({ ...current, stock })
      if (current.stock === stock) return
      const at = new Date().toISOString()
      const products = this.products.map((product) => product.id === id
        ? { ...product, stock, updatedAt: at }
        : product)
      this.commit(products, '调整库存', current.sku + ' · ' + current.stock + ' → ' + stock, at)
    },
    remove(id) {
      const product = this.products.find((item) => item.id === id)
      if (!product) throw new Error('商品已不存在')
      if (product.status === 'active') throw new Error('请先下架商品，再执行删除')
      this.commit(this.products.filter((item) => item.id !== id), '删除商品', product.name + ' · ' + product.sku)
    },
  },
})


<script setup>
import { useRoute } from 'vue-router'
import { useCatalog } from '../stores/catalog.js'

const route = useRoute()
const catalog = useCatalog()
const links = [
  { name: 'home', label: '运营总览', icon: '◈' },
  { name: 'products', label: '商品管理', icon: '▤' },
  { name: 'inventory', label: '库存预警', icon: '◇' },
  { name: 'activity', label: '操作记录', icon: '≡' },
]
</script>

<template>
  <div class="shell">
    <aside class="sidebar">
      <RouterLink class="brand" :to="{ name: 'home' }">
        <span class="brand-mark" aria-hidden="true">◈</span>
        <span>商品运营台<small>PRODUCT OPERATIONS</small></span>
      </RouterLink>
      <nav aria-label="工作台导航">
        <RouterLink v-for="link in links" :key="link.name" :to="{ name: link.name }" class="nav-link">
          <span class="nav-icon" aria-hidden="true">{{ link.icon }}</span>
          {{ link.label }}
          <span v-if="link.name === 'inventory' && catalog.lowProducts.length" class="nav-count">
            {{ catalog.lowProducts.length }}
          </span>
        </RouterLink>
      </nav>
      <div class="sidebar-footer"><span class="dot"></span> 本地演示工作区</div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <div class="breadcrumb">工作台 <span>/</span> <strong>{{ route.meta.title }}</strong></div>
        <div class="operator"><span class="avatar" aria-hidden="true">运</span> 运营人员</div>
      </header>
      <main id="main-content" class="content">
        <p v-if="catalog.loadWarning" class="storage-warning" role="alert">{{ catalog.loadWarning }}</p>
        <RouterView />
      </main>
    </div>
  </div>
</template>


import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '../layouts/AdminLayout.vue'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AdminLayout,
      children: [
        { path: '', name: 'home', component: () => import('../views/DashboardView.vue'), meta: { title: '运营总览' } },
        { path: 'products', name: 'products', component: () => import('../views/products/ProductsView.vue'), meta: { title: '商品管理' } },
        { path: 'inventory', name: 'inventory', component: () => import('../views/InventoryView.vue'), meta: { title: '库存预警' } },
        { path: 'activity', name: 'activity', component: () => import('../views/ActivityView.vue'), meta: { title: '操作记录' } },
        { path: ':pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue'), meta: { title: '页面不存在' } },
      ],
    },
  ],
})

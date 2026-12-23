# 商品运营管理后台

基于 Vue 3、Vite、JavaScript、Vue Router、Pinia、Element Plus 和 ECharts 的商品运营工作台。演示数据和操作记录保存在当前浏览器的 localStorage 中。

## 本地运行

使用 Node.js 22.12+ 和 npm。在项目目录内运行：

```powershell
npm.cmd ci
npm.cmd run dev
```

`npm.cmd run build` 生成 `dist/`，`npm.cmd run preview` 可以预览产物。使用 History 路由部署时，静态服务器需要将前端页面路径回退到 `index.html`，以支持直接访问和刷新子路由。

## 功能

| 页面 | 功能 |
| --- | --- |
| 运营总览 | 商品与库存指标、类目库存柱状图、上架状态环形图、近期更新 |
| 商品管理 | 名称与 SKU 搜索、类目与状态过滤、分页、新增、编辑、删除、批量上下架 |
| 库存预警 | 查看缺货和低库存商品、调整库存、联动商品列表 |
| 操作记录 | 浏览本地新增、编辑、上下架、库存调整和删除记录 |

## 目录

| 路径 | 职责 |
| --- | --- |
| `src/router/`、`src/layouts/` | 路由表、后台外壳和导航 |
| `src/views/` | 四个路由页面及商品表单 |
| `src/components/` | 页面标题、商品状态和图表容器 |
| `src/domain/` | 商品约束、预警规则、格式化和样例数据 |
| `src/stores/` | 商品状态、更新动作和本地持久化 |
| `src/styles/` | 主题样式和响应式布局 |

项目介绍、演示流程、关键代码和常见问答见 [面试讲解](INTERVIEW.md)。


<script setup>
import { statusLabels } from '../domain/catalog.js'

defineProps({ status: { type: String, required: true } })
</script>

<template>
  <span class="status-chip" :class="status"><span class="dot"></span>{{ statusLabels[status] }}</span>
</template>


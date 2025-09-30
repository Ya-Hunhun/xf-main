<template>
  <div class="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6">
    <!-- 标题 -->
    <h2 class="text-xl font-bold text-gray-800 mb-4">选择租户</h2>

    <!-- 小卡片列表 -->
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
      <div
        v-for="tenant in tenants"
        :key="tenant.id"
        class="relative w-32 h-32 sm:w-25 sm:h-25 flex items-center justify-center rounded-xl shadow-md cursor-pointer transition-all duration-200"
        :class="selectedTenantId === tenant.id 
          ? 'border-2 border-blue-500 bg-blue-50' 
          : 'border border-gray-300 bg-white hover:shadow-lg'"
        @mouseenter="hoverId = tenant.id"
        @mouseleave="hoverId = null"
        @click="selectedTenantId = tenant.id"
      >
        <!-- 默认显示名字首字 -->
        <div v-if="hoverId !== tenant.id" class="text-3xl font-bold text-gray-700">
          {{ tenant.name.charAt(0) }}
        </div>

        <!-- 悬停时显示详细信息 -->
        <div
          v-else
          class="absolute inset-0 flex flex-col items-center justify-center bg-white/90 rounded-xl text-center px-2"
        >
          <h3 class="text-lg font-semibold text-gray-800">{{ tenant.name }}</h3>
          <p class="text-sm text-gray-500 mt-1">{{ tenant.description }}</p>
        </div>
      </div>
    </div>

    <!-- 确认按钮 -->
    <div class="mt-6 flex justify-end">
      <button
        class="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-gray-300"
        :disabled="!selectedTenantId"
        @click="confirmSelection"
      >
        确认选择
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Tenant {
  id: number
  name: string
  description: string
}

// 模拟租户数据
const tenants = ref<Tenant[]>([
  { id: 1, name: 'A租户 A', description: '这是租户 A 的描述' },
  { id: 2, name: 'B租户 B', description: '这是租户 B 的描述' },
  { id: 3, name: 'C租户 C', description: '这是租户 C 的描述' },
])

// 当前悬停的租户 ID
const hoverId = ref<number | null>(null)

// 当前选中的租户 ID
const selectedTenantId = ref<number | null>(null)

const confirmSelection = () => {
  if (selectedTenantId.value) {
    const tenant = tenants.value.find(t => t.id === selectedTenantId.value)
    alert(`已选择租户：${tenant?.name}`)
  }
}
</script>
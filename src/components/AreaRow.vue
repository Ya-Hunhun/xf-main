<template>
  <div class="px-4 py-3 m-0 transition-colors" :class="[
      level === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 hover:bg-gray-100'
    ]">
    <div class="grid grid-cols-10 gap-2 items-center text-sm w-full">
      <!-- 展开按钮 -->
      <div class="col-span-1 text-center" :style="{ paddingLeft: level * 16 + 'px' }">
        <button
          v-if="area.children && area.children.length"
          @click="toggle"
          class="flex items-center justify-center w-6 h-6 rounded-full hover:bg-gray-100 transition-colors mx-auto"
        >
          <i
            class="fa-solid fa-chevron-right text-gray-600 text-xs transition-transform duration-200"
            :class="{ 'rotate-90': expanded.has(area.id) }"
          ></i>
        </button>
      </div>

      <!-- 区域名称（只缩进，不改变整体宽度） -->
      <div class="col-span-2 font-medium text-gray-900 text-center ">
        {{ area.groupName }}
      </div>

      <!-- 类型 -->
      <div class="col-span-2 text-center text-gray-700">
        {{ area.type }}
      </div>

      <!-- 地址 -->
      <div class="col-span-3 text-center text-gray-600 truncate">
        {{ area.address || '-' }}
      </div>

      <!-- 操作 -->
      <div class="col-span-2 text-center">
        <div class="flex justify-center gap-2 pt-2">
          <button
            class="flex items-center px-3 py-1.5 text-sm rounded-md bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-600 hover:text-[#f9fafb] hover:border-blue-600 transition"
            @click="$emit('handle-edit', area)">
            <i class="fa-solid fa-pen mr-1"></i> 编辑
          </button>

          <button
            class="flex items-center px-3 py-1.5 text-sm rounded-md bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-[#f9fafb] hover:border-red-600 transition"
            @click="$emit('handle-delete', area)">
            <i class="fa-solid fa-trash mr-1"></i> 删除
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- 子区域（宽度保持一致） -->
  <transition name="fade">
    <div v-if="expanded.has(area.id)" class="space-y-1">
      <AreaRow v-for="(child, i) in area.children" :key="child.id" :area="child" :index="i" :level="level + 1"
        :expanded="expanded" @toggle-children="$emit('toggle-children', $event)"
        @show-detail="$emit('show-detail', $event)" @handle-edit="$emit('handle-edit', $event)"
        @handle-delete="$emit('handle-delete', $event)" />
    </div>
  </transition>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from "vue"

interface Area {
  id: number
  groupName: string
  type: string
  address?: string
  children?: Area[]
}

const props = defineProps<{
  area: Area
  index: number
  level: number
  expanded: Set<number>
}>()

const emit = defineEmits<{
  (e: "toggle-children", id: number): void
  (e: "show-detail", area: Area): void
  (e: "handle-edit", area: Area): void
  (e: "handle-delete", area: Area): void
}>()

const toggle = () => {
  emit("toggle-children", props.area.id)
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>

<template>
  <div
    class="bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 shadow hover:shadow-md transition-all duration-300 p-5 flex flex-col gap-4"
  >
    <!-- header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <!-- 图标区 -->
        <div class="w-12 h-12 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">
          <i class="fa-solid fa-video text-xl"></i>
        </div>

        <!-- 摄像头名称 -->
        <div>
          <h2 class="text-lg font-semibold text-gray-800">
            {{ camera.cameraName }}
          </h2>
          <p class="text-xs text-gray-500">
            {{ camera.cameraType || "未知类型" }}
          </p>
        </div>
      </div>

      <!-- 状态点 -->
      <span
        :class="[
          'w-3 h-3 rounded-full',
          camera.isLive === '1' ? 'bg-green-500' : 'bg-gray-400'
        ]"
        title="设备状态"
      ></span>
    </div>

    <!-- 基本信息 -->
    <div class="grid grid-cols-2 gap-y-2 text-sm text-gray-600">
      <div>
        <span class="text-gray-400">SN：</span>
        <span class="font-mono">{{ camera.cameraSn || "-" }}</span>
      </div>
      <div>
        <span class="text-gray-400">安装区域：</span>
        <span>{{ address || "未安装" }}</span>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="flex justify-end gap-2 pt-2 border-t border-gray-100">
      <button
        class="px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white text-gray-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition"
        @click="handleEdit"
      >
        <i class="fa-solid fa-pen mr-1"></i> 编辑
      </button>
      <button
        class="px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white text-gray-600 hover:border-red-500 hover:text-red-600 hover:bg-red-50 transition"
        @click="handleDelete"
      >
        <i class="fa-solid fa-trash mr-1"></i> 删除
      </button>
    </div>
  </div>
</template>



<script setup lang="ts">
import { useEnvStore } from '@/store/environment';
import { defineProps, defineEmits, computed, onMounted } from 'vue'


interface camera{
    id:number,
    cameraName:string,
    cameraType:string,
    cameraSn:string,
    cameraGroupId:number
    isLive?:string
}

const props = defineProps<{
  camera: camera
}>()

const envStore = useEnvStore()

const address = computed(()=> envStore.areas.find(a => a.Id === props.camera.cameraGroupId )?.address)

const emit = defineEmits<{
  edit: [camera: camera]
  delete: [camera: camera]
}>()

const handleEdit = () => {
  emit('edit', props.camera)
}

const handleDelete = () => {
  emit('delete', props.camera)
}

onMounted(()=>{
})
</script>

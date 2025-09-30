<template>
  <div class="flex-1 bg-gray-50 h-full overflow-y-auto">
    <div class="bg-white rounded-xl shadow-card p-6 pb-1 m-4 mb-1">

      <!-- 页面标题和操作区 -->
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
        <div class="min-w-0">
          <h3 class="text-lg font-semibold text-gray-800">实时视频监控</h3>
          <p class="text-gray-500 mt-1">实时查看各区域摄像头监控画面</p>
        </div>

        <div class="flex flex-wrap items-center gap-4 flex-shrink-0">
          <div class="flex items-center ">
            <select v-model="selectAttrbute"
              class="appearance-none border-0 rounded-lg py-2as pl-2 pr-2 focus:outline-none text-sm">
              <option value="温度">温度字体</option>
              <option value="湿度">湿度字体</option>
              <option value="电流">电流字体</option>
            </select>
            <p class="pr-2">:</p>
            <div class="rounded border border-gray-300" :style="{ backgroundColor: textColor }">
              <input class="appearance-none rounded w-8 h-6 p-0 border border-gray-300 overflow-hidden opacity-0"
                v-model="textColor" type="color" />
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button class="px-4 py-2 rounded-lg text-sm font-medium transition-all border-2"
              :class="currentView === 4 ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-primary hover:text-white hover:border-primary'"
              @click="$emit('change-view', 4)">
              4路
            </button>
            <button class="px-4 py-2 rounded-lg text-sm font-medium transition-all border-2"
              :class="currentView === 9 ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-primary hover:text-white hover:border-primary'"
              @click="$emit('change-view', 9)">
              9路
            </button>
            <button class="px-4 py-2 rounded-lg text-sm font-medium transition-all border-2"
              :class="currentView === 16 ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-primary hover:text-white hover:border-primary'"
              @click="$emit('change-view', 16)">
              16路
            </button>
          </div>

          <div class="relative">
            <select :value="cameraFilter" @change="$emit('filter-change', ($event.target as HTMLSelectElement).value)"
              class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm">
              <option value="all">全部摄像头</option>
              <option v-for="area in deviceTreeAreas" :key="area.id" :value="area.id">
                {{ area.groupName }}
              </option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <i class="fa-solid fa-chevron-down text-xs"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- 摄像头网格 -->
      <div :class="gridClass">
        <!-- 已有的摄像头 -->
        <CameraCard v-for="camera in getvisibleCameras(filteredCameras)"
          :key="camera.id" :camera="camera"
          :selectAttrbute="selectAttrbute"
          :textColor="textColor" :view-mode="currentView"
          @play="(sn, isManual) => $emit('play-video', sn, isManual)"
          @remove="$emit('remove-camera', $event)" />
        <!-- 空白占位符 -->
        <div v-for="placeholder in placeholderCount" :key="`placeholder-${placeholder}`"
          class="relative rounded-lg overflow-hidden group transition-all duration-300 aspect-video bg-gray-50 hover:bg-gray-100 cursor-pointer border-2 border-dashed border-gray-300 hover:border-gray-400"
          @click="$emit('show-device-selector')">
          <!-- 默认状态 -->
          <div
            class="absolute inset-0 flex items-center justify-center group-hover:opacity-0 transition-opacity duration-300">
            <div class="text-center text-gray-400">
              <i class="fa-solid fa-video mb-2"
                :class="currentView === 16 ? 'text-lg' : currentView === 9 ? 'text-2xl' : 'text-3xl'"></i>
              <p :class="currentView === 16 ? 'text-xs' : currentView === 9 ? 'text-sm' : 'text-base'">暂无摄像头</p>
            </div>
          </div>

          <!-- 悬停状态 -->
          <div
            class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div class="text-center text-gray-600">
              <div
                :class="`mb-3 ${currentView === 16 ? 'w-6 h-6' : currentView === 9 ? 'w-8 h-8' : 'w-12 h-12'} bg-white border-2 border-gray-300 hover:border-gray-400 rounded-lg flex items-center justify-center mx-auto transition-all shadow-sm hover:shadow-md`">
                <i class="fa-solid fa-plus text-gray-500"
                  :class="currentView === 16 ? 'text-xs' : currentView === 9 ? 'text-sm' : 'text-lg'"></i>
              </div>
              <p :class="currentView === 16 ? 'text-xs' : currentView === 9 ? 'text-sm' : 'text-base'">从设备树添加</p>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end px-4 py-3 sm:px-2">
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-end">
          <div class="flex items-center space-x-2">
            <button @click="handleCurrentChange(pageNum - 1)" :disabled="pageNum <= 1"
              class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              上一页
            </button>

            <div class="flex space-x-1">
              <button v-for="page in visiblePages" :key="page" @click="handleCurrentChange(page)" :class="[
                'px-3 py-1 text-sm border rounded',
                page === pageNum
                  ? 'border-[#2E54EB] bg-[#2E54EB] text-white'
                  : 'border-gray-300 hover:bg-gray-50'
              ]">
                {{ page }}
              </button>
            </div>

            <div class="flex space-x-1">
              <button @click="addPage()" class="px-3 py-1 text-sm border rounded border-gray-300 hover:bg-gray-50">
                +
              </button>
            </div>

            <button @click="handleCurrentChange(pageNum + 1)" :disabled="pageNum >= Math.ceil(total / currentView)"
              class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import CameraCard from './CameraCard.vue';
import { use4916CameraStore } from '@/store/4916camera';
import { useEnvStore } from '@/store/environment';

interface Camera {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: 'online' | 'offline'| 'alarm';
  temperature?: string;
  humidity?: string;
  time: string;
  alert: boolean;
  alertMessage?: string;
}

interface DeviceArea {
  id: number;
  groupName: string;
  cameras: Camera[];
}

interface Props {
  cameras: Camera[];
  currentView: number;
  cameraFilter: string;
  deviceTreeAreas: DeviceArea[];
}

const props = defineProps<Props>();

const selectAttrbute = ref<string>('温度')
const textColor = ref('#ffffff')


// const filteredCameras = computed(() => {
//   if (props.cameraFilter === 'all') {
//     return props.cameras;
//   }
//   //根据选择的设备树节点筛选当前监控列表中的摄像头
//   const selectedArea = props.deviceTreeAreas.find(area => area.id === Number(props.cameraFilter));
//   if (selectedArea) {
//     const areaSns = selectedArea.cameras.map(device => device.sn);
//     return props.cameras.filter(camera => areaSns.includes(camera.sn));
//   }
//   return props.cameras.filter(camera => camera.type === props.cameraFilter);
// });
const envStore = useEnvStore()
// cameraFilter

const filteredCameras = computed(() => {
  if (props.cameraFilter === 'all') {
    return props.cameras;
  }
  
  // 根据选择的区域ID筛选摄像头
  
  const selectedAreaData = envStore.areas.find(area => area.Id === Number(props.cameraFilter));
  if (!selectedAreaData) {
    return props.cameras;
  }
  
  // 筛选出属于该区域的摄像头(包子区域)
  return props.cameras.filter(camera => {
    // 首先尝试通过SN匹配
    if ((camera as any).sn) {
      return selectedAreaData.areaAllCamera.includes((camera as any).id);
    }
  });
});



// 获取当前视图应该显示的摄像头列表
const getvisibleCameras = (cameras:Camera[]) =>{
  const start = (pageNum.value - 1) * props.currentView
  return cameras.slice(start, start + props.currentView)
}

// 计算需要显示的空白占位符数量
const placeholderCount = computed(() => {
  const actualCameras = getvisibleCameras(filteredCameras.value).length;
  const maxSlots = props.currentView;
  return Math.max(0, maxSlots - actualCameras);
});

const gridClass = computed(() => {
  switch (props.currentView) {
    case 4:
      return 'grid grid-cols-1 sm:grid-cols-2 gap-4';
    case 9:
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';
    case 16:
      return 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4';
    default:
      return 'grid grid-cols-1 sm:grid-cols-2 gap-4';
  }
});

//当前页
const cameraStore = use4916CameraStore()
const pageNum = ref(1)

// 总摄像头数量
const total = computed(() => cameraStore.cameraCount)

// 总页数
const totalPages = computed(() => {
  return (Math.max(1, Math.ceil(total.value / props.currentView)))
})

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, pageNum.value - 2)
  const end = Math.min(totalPages.value, pageNum.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

const handleCurrentChange = (page: number) => {
  if (page >= 1 && page <= total.value) {
    pageNum.value = page
  }
}

const addPage = () => {
    // 判断是否正好填满当前页
  pageNum.value = totalPages.value
  if (total.value === props.currentView * totalPages.value) {
    pageNum.value = totalPages.value + 1
  } else {
    console.warn('请在当前页添加摄像头')
  }
}

watch(()=>props.currentView,()=>{
  pageNum.value = 1
})

</script>

<style scoped>
.shadow-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
</style> 
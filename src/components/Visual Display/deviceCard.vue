<template>
  <dv-border-box13 class="mt-20" :color="['#80f7fd', '#2c6c78']" backgroundColor="rgba(7, 31, 35,0.6)">
    <div class="p-6 w-100 h-92">
      <h3 class="text-lg md:text-xl font-semibold text-white mb-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i class="fa fa-cubes text-[#04eef1] transition-transform duration-300 hover:scale-110"></i>
          <span>区域列表</span>
        </div>
      </h3>
      <div v-if="devices.length > 0"
        class="max-h-[calc(100%-3rem)] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent hover:scrollbar-thumb-gray-600 transition-all">
        <div class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 gap-4 p-2 items-center justify-items-center">
          <div v-for="d in props.devices" :key="d.id" class="relative w-38 h-30 p-4 rounded-xl 
                  bg-gradient-to-br from-gray-800/90 to-gray-900/90 
                  border border-gray-700/50 hover:border-[#04eef1]/30
                  shadow-md hover:shadow-[0_0_15px_rgba(4,238,241,0.15)] 
                  transition-all duration-300 group overflow-hidden 
                  hover:scale-[1.03] hover:translate-y-[-2px]" @mouseenter="showSerialTooltip(d.serialNumber)"
            @mouseleave="hideSerialTooltip()">
            <!-- 图标区域 -->
            <div :class="[
              'w-10 h-10 rounded-lg flex items-center justify-center mb-4 z-10',
              'shadow-[0_0_8px_rgba(0,0,0,0.2)]',
              getDeviceIconBg(d.status)
            ]">
              <i :class="[
                getDeviceIcon(d.type),
                getDeviceIconColor(d.status),
                'text-xl transition-all duration-300 group-hover:rotate-6 group-hover:scale-110'
              ]"></i>
            </div>

            <!-- 信息区域-->
            <div class="z-10 space-y-1">
              <div class="text-base font-semibold text-white 
                          transition-colors duration-300 group-hover:text-[#04eef1]">
                {{ types[Number(d.type) - 1] || '未知设备' }}
              </div>
              <div class="text-xs text-gray-300 truncate 
                          pb-1 border-b border-gray-700/30">
                序列号：{{ d.serialNumber || '未设置' }}
              </div>
              <div class="text-xs font-medium" :class="d.status === '1' ? 'text-green-400' : 'text-red-400'">
                {{ d.status === '1' ? '正常运行' : '已离线' }}
              </div>
            </div>

            <!--状态指示 -->
            <div class="absolute top-4 right-4 flex items-center gap-1.5 z-10">
              <div class="w-2.5 h-2.5 rounded-full" :class="d.status === '1'
                ? 'bg-green-400 animate-pulse [animation-duration:2s]'
                : 'bg-red-400'"></div>
              <div class="text-xs text-white px-1.5 py-0.5 rounded 
                          bg-black/30 backdrop-blur-sm">
                {{ d.status === '1' ? '在线' : '离线' }}
              </div>
            </div>

            <!-- 装饰元素 -->
            <div class="absolute -bottom-6 -right-6 w-20 h-20 opacity-5 group-hover:opacity-10 
                        transition-opacity duration-500 z-0">
              <i :class="[
                getDeviceIcon(d.type),
                'fa-solid fa-microchip text-[60px] text-white transform rotate-12']"></i>
            </div>
          </div>
        </div>
      </div>


      <div v-else 
        class="w-full h-70 flex flex-col items-center justify-center p-6 
          bg-gradient-to-br from-gray-800/90 to-gray-900/90 
          rounded-xl border border-gray-700/50">
        <div class="w-16 h-16 rounded-lg flex items-center justify-center mb-5 
                    bg-gray-800 border border-gray-700/50
                    shadow-[0_0_10px_rgba(0,0,0,0.2)]">
          <i class="fa-solid fa-microchip text-gray-500 text-2xl"></i>
        </div>
        <h3 class="text-white font-medium text-lg mb-2">区域暂无设备</h3>
        <p class="text-gray-400 text-sm text-center max-w-xs mb-6">
          当前区域未添加任何设备<br>
          请通过设备管理添加新设备
        </p>
        <button class="px-5 py-2 text-sm text-[#04eef1] bg-gray-800/80 hover:bg-gray-700/80
                      rounded-lg transition-all duration-300 border border-gray-700/50 
                      hover:border-[#04eef1]/30 hover:shadow-[0_0_15px_rgba(4,238,241,0.15)]
                      flex items-center gap-2">
          <i class="fa-solid fa-plus-circle"></i>
          添加设备
        </button>
      </div>

      
    </div>
  </dv-border-box13>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getDeviceType as getDeviceTypeApi } from '@/api/device/device'
// 设备接口
interface Device {
  id: number
  type: string
  serialNumber: string
  status: string
  alarm?: boolean
}

const types = ref<string[]>([])

// Props
const props = defineProps<{
  devices: Device[]
}>()

// 获取设备类型
const getDeviceType = async () => {
  try {
    const res = await getDeviceTypeApi()
    types.value = res.map(t => t.deviceTypeName)
  } catch (error) {
    console.error(error)
  }
}

// 获取图标样式
const getDeviceIcon = (type: string) => {
  const icons = {
    '1': 'fa-solid fa-video',
    '2': 'fa-solid fa-bell',
    '3': 'fa-solid fa-network-wired',
    '4': 'fa-solid fa-temperature-quarter',
    '5': 'fa-solid fa-server',
    '6': 'fa-solid fa-microchip'
  }
  return icons[type as keyof typeof icons] || 'fa-solid fa-microchip'
}

// 图标背景色（深色+科技蓝）
const getDeviceIconBg = (status: string) => {
  if (status === '0') return 'bg-gray-700' // 离线设备灰色
  return 'bg-[#012c2c] group-hover:shadow-[0_0_8px_#01f8f766]'
}

// 图标颜色（青蓝主色）
const getDeviceIconColor = (status: string) => {
  if (status === '0') return 'text-gray-400'
  return 'text-[#01f8f7] group-hover:text-[#01f8f7] group-hover:drop-shadow-[0_0_6px_#01f8f7]'
}

//
const tooltipSerial = ref('');

const showSerialTooltip = (serial: string) => {
  // 仅当序列号长度超过10时显示tooltip（避免短文本冗余）
  if (serial && serial.length > 10) {
    tooltipSerial.value = serial;
  }
};

const hideSerialTooltip = () => {
  tooltipSerial.value = '';
};


onMounted(() => {
  getDeviceType()
})

</script>


<style scoped></style>

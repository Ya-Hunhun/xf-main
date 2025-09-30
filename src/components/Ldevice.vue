<template>
  <!-- 设备管理区域 -->
  <div class="bg-white rounded-xl shadow-card p-6 mb-6">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-lg font-semibold text-gray-800">设备管理</h3>
      <div class="flex items-center space-x-3">
        <!-- 搜索框 -->
        <div class="relative">
          <input v-model="searchQuery" type="text" placeholder="搜索设备..."
            class="w-64 pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-sm">
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>

        <!-- 状态筛选 -->
        <div class="relative">
          <select v-model="statusFilter"
            class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm">
            <option value="">全部状态</option>
            <option value="1">在线</option>
            <option value="0">离线</option>
            <!-- <option value="disabled">未安装</option> -->
          </select>
          <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <i class="fa-solid fa-chevron-down text-xs"></i>
          </div>
        </div>

        <!-- 设备类型筛选 -->
        <div class="relative">
          <select v-model="typeFilter"
            class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm">
            <option value="">全部类型</option>
            <option v-for="(type,index) in deviceTypes" :value="index + 1">{{type}}</option>
          </select>
          <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <i class="fa-solid fa-chevron-down text-xs"></i>
          </div>
        </div>


        <router-link to="/device"
          class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 shadow-sm transition-all flex items-center">
          <i class="fa-solid fa-plus mr-2"></i>
          <span>添加设备</span>
        </router-link>
      </div>
    </div>

    <!-- 设备统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">设备总数</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ totalDevices }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <i class="fa-solid fa-microchip text-blue-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">在线设备</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{statusFilter !=='0' ? onlineCount : 0 }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
            <i class="fa-solid fa-circle-check text-green-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm">离线设备</p>
            <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ statusFilter !=='1' ? outlineCount : 0 }}</h3>
          </div>
          <div class="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <i class="fa-solid fa-circle-xmark text-red-600"></i>
          </div>
        </div>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th
              class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
              @click="sortBy('name')">
              <div class="flex items-center">
                <span>设备名称</span>
              </div>
            </th>
            <th
              class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
              @click="sortBy('type')">
              <div class="flex items-center">
                <span>设备类型</span>
              </div>
            </th>
            <th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">网关地址
            </th>
            <th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">位置
            </th>
            <th
              class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
              @click="sortBy('status')">
              <div class="flex items-center">
                <span>状态</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="device in deviceList" :key="device.id" class="hover:bg-gray-50 transition-colors">
            <!-- 设备名称 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <div :class="[
                  'w-8 h-8 rounded-lg flex items-center justify-center mr-3',
                  getDeviceIconBg(device.type, device.status)
                ]">
                  <i :class="[
                    getDeviceIcon(device.type),
                    getDeviceIconColor(device.type, device.status)
                  ]"></i>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ deviceTypes[Number(device.type) - 1] + '-'
                    + device.model }}</div>
                  <div class="text-xs text-gray-500">{{ device.serialNumber }}</div>
                </div>
              </div>
            </td>
            <!-- 设备类型 -->
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="text-sm text-gray-900">{{ deviceTypes[Number(device.type) - 1]}}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="text-sm text-gray-900">{{ device.gatewayId || '-' }}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="text-sm text-gray-900">{{ device.address }}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span :class="[
                'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                getStatusBadgeClass(device.status)
              ]">
                {{ getStatusText(device.status) }}
              </span>
            </td>
            <!-- <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ device.lastOnline }}
                </td> -->
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between bg-white px-4 py-3 border border-gray-200 rounded-lg">
      <div class="flex items-center">
        <span class="text-sm text-gray-700">
          共 {{ totalDevices }} 条记录，每页显示 {{ pageSize }} 条
        </span>
      </div>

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

        <button @click="handleCurrentChange(pageNum + 1)" :disabled="pageNum >= Math.ceil(totalDevices/pageSize)"
          class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { 
  getDeviceList,
  getDeviceType, 
} from '../api/device/device'
import type { 
  Device, 
  DeviceListParams,
} from '../api/device/type'

// 响应式数据
const searchQuery = ref('')
const statusFilter = ref('')
const typeFilter = ref('')
const currentPage = ref(1)
const pageNum = ref(1)
const pageSize = ref(10)
const sortField = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')
// const selectAll = ref(false)
// const selectedDevices = ref<number[]>([])
const loading = ref(false)
const error = ref('')

// 设备列表数据 - 从API获取
const deviceList = ref<Device[]>([])
const deviceTypes = ref<string[]>([])
const totalDevices = ref(0)

// API调用函数
const fetchDeviceList = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const params: DeviceListParams = {
      pageNum: pageNum.value,
      pageSize: pageSize.value, // 获取所有设备用于前端分页
      serialNumber: searchQuery.value || undefined,
      deviceType: Number(typeFilter.value) || undefined,
      deviceStatus: statusFilter.value || undefined,
    }
    
    const response = await getDeviceList(params)
    
    deviceList.value = response.records || []

    totalDevices.value = response.total || 0
  } catch (err) {
    error.value = '获取设备列表失败'
    console.error('获取设备列表失败:', err)
  } finally {
    loading.value = false
  }
}

//获取分类列表
const getDeviceTyps = async()=>{
  try{
    const res = await getDeviceType()
    if(res){
      deviceTypes.value = res.map(type => type.deviceTypeName)
    }
  }catch (err) {
    error.value = '获取设备类型失败'
    console.error(' 获取设备类型失败:', err)
  }
}

// 获取在现设备数量
const onlineCount = ref()
const deviceOnline = async () => {
  try {
    const params: DeviceListParams = {
      pageNum: pageNum.value,
      pageSize: pageSize.value, // 获取所有设备用于前端分页
      serialNumber: searchQuery.value || undefined,
      deviceType: Number(typeFilter.value) || undefined,
      deviceStatus: '1',
    }
    const response = await getDeviceList(params)
    onlineCount.value = response.total
  } catch (err) {
    console.error('获取在现设备数量失败:', err)
  }
}
// 获取离线设备数量
const outlineCount = ref()
const deviceOutline = async () => {
  try {
    const params: DeviceListParams = {
      pageNum: pageNum.value,
      pageSize: pageSize.value, // 获取所有设备用于前端分页
      serialNumber: searchQuery.value || undefined,
      deviceType: Number(typeFilter.value) || undefined,
      deviceStatus: '0',
    }
    const response = await getDeviceList(params)
    outlineCount.value = response.total
  } catch (err) {
    console.error('获取离线设备数量失败:', err)
  }
}

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, pageNum.value - 2)
  const end = Math.min( Math.ceil(totalDevices.value/pageSize.value) , pageNum.value + 2)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// 方法
const sortBy = (field: string) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'asc'
  }
}

const getDeviceIcon = (type: string) => {
  const icons = {
    '1': 'fa-solid fa-video',
    '2': 'fa-solid fa-bell',
    '3': 'fa-solid fa-network-wired',
    '4': 'fa-solid fa-temperature-quarter',
    '5': 'fa-solid fa-network-wired',
    '6': 'fa-solid fa-network-wired'
  }
  return icons[type as keyof typeof icons] || 'fa-solid fa-microchip'
}

const getDeviceIconBg = (type: string, status: string) => {
  if (status === '0') return 'bg-gray-100'
  const backgrounds = {
    '1': 'bg-blue-100',
    '2': 'bg-yellow-100',
    '3': 'bg-purple-100',
    '4': 'bg-green-100',
    '5': 'bg-purple-100',
    '6': 'bg-purple-100'
  }
  return backgrounds[type as keyof typeof backgrounds] || 'bg-gray-100'
}

const getDeviceIconColor = (type: string, status: string) => {
  if (status === '0') return 'text-gray-400'
  
  const colors = {
    '1': 'text-blue-600',
    '2': 'text-yellow-600',
    '3': 'text-purple-600',
    '4': 'text-green-600',
    '5': 'text-purple-600',
    '6': 'text-purple-600'
  }
  return colors[type as keyof typeof colors] || 'text-gray-600'
}

// const getDeviceTypeName = (type: string) => {
//   return type || '未知设备'
// }

const getStatusText = (status: string) => {
  const texts = {
    '1': '在线',
    '0': '离线',
  }
  return texts[status as keyof typeof texts] || '未知'
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    '1': 'bg-green-100 text-green-800',
    '0': 'bg-red-100 text-red-800',
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}


const handleCurrentChange = (page: number) => {
  if (page >= 1 && page <= totalDevices.value) {
    pageNum.value = page
  }
}

watch([searchQuery, statusFilter, typeFilter,pageNum], () => {
  currentPage.value = 1
  fetchDeviceList()
  deviceOnline()
  deviceOutline()
})

// 生命周期
onMounted(() => {
  fetchDeviceList()
  getDeviceTyps()
  deviceOnline()
  deviceOutline()
})
</script>

<style scoped>
.shadow-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
</style>
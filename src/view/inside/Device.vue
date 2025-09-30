<template>
  <div class="min-h-screen w-full relative overflow-hidden bg-gray-50">
    <div class="p-3 m-3 min-h-[calc(100vh-50px)] p-5 bg-white relative">
      <!-- 页面标题 -->
      <div class="font-medium text-base pl-2 border-l-4 border-[#2667ff] leading-4 h-4 mb-6">
        设备管理
      </div>
      
      <!-- 操作栏 -->
      <div class="operation-container">
        <div class="operation-bar">
          <div class="btn-group">
            <button @click="addDevice" class="el-button primary">新增设备</button>
            <!-- <button @click="importDevices" class="el-button success">批量导入设备</button> -->
          </div>
          <div class="filter-group">
            <select v-model="statusFilter" @change="statusChange" class="el-select">
              <option value="">状态筛选</option>
              <option value="0">离线</option>
              <option value="1">正常</option>
              <!-- <option value="2">未安装</option> -->
            </select>
            <select v-model="viewType" class="el-select">
              <option value="card">卡片视图</option>
              <option value="list">列表视图</option>
            </select>
            <input 
              v-model="searchKeyword" 
              type="text" 
              class="el-input" 
              placeholder="请输入设备序列号"
              @input="handleSearch"
            />
          </div>
        </div>

        <!-- 标签筛选栏-->
        <div class="tab-container">
          <!-- 设备类型筛选 -->
          <div class="tab-row">
            <span class="el-tag" :class="{ active: deviceTypeFilter === undefined }" @click="setDeviceTypeFilter(undefined)">全部设备</span>
            <span v-for="type in deviceTypes" class="el-tag" 
            :class="{ active: deviceTypeFilter === type.id }" 
            @click="setDeviceTypeFilter(type.id)">
            {{ type.deviceTypeName }}
          </span>
          </div>
        </div>
      </div>



      <!-- 设备列表内容区域 -->
      <div class="mb-5">
        <!-- 错误提示 -->
        <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {{ error }}
        </div>
        
        <!-- 加载状态 -->
        <div v-if="loading" class="flex justify-center items-center py-12">
          <div class="text-gray-500">加载中...</div>
        </div>
        
        <!-- 无数据提示 -->
        <div v-else-if="!loading && filteredDevices.length === 0" class="flex justify-center items-center py-12">
          <div class="text-gray-500">暂无设备数据</div>
        </div>
        
        <!-- 卡片视图 -->
        <div v-else-if="viewType === 'card'" class="grid grid-cols-3 gap-5">
          <DeviceCard 
            v-for="device in filteredDevices" 
            :key="device.id"
            :device="device"
            :deviceTypes = "deviceTypes"
            @edit="handleEdit"
            @delete="handleDelete"
          />
        </div>

        <!-- 列表视图 -->
        <div v-else-if="viewType === 'list'" class="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <!-- 表头 -->
          <div class="bg-gray-50 border-b border-gray-200 px-4 py-3">
            <div class="grid grid-cols-23 gap-2 text-sm font-medium text-gray-700">
              <div class="col-span-1 text-center">序号</div>
              <div class="col-span-3 text-center">设备类型-型号</div>
              <div class="col-span-4 text-center">网关ID</div>
              <div class="col-span-3 text-center">IMEI</div>
              <div class="col-span-2 text-center">厂商</div>
              <div class="col-span-2 text-center">设备状态</div>
              <div class="col-span-2 text-center">安装区域</div>
              <div class="col-span-3 text-center">安装时间</div>
              <div class="col-span-3 text-center">操作</div>
            </div>
          </div>
          
          <!-- 表格内容 -->
          <div class="divide-y divide-gray-200">
            <div 
              v-for="(device, index) in filteredDevices" 
              :key="device.id"
              class="px-4 py-5 hover:bg-gray-50 transition-colors min-h-[80px]"
            >
              <div class="grid grid-cols-23 gap-2 items-start text-sm">
                <!-- 序号 -->
                <div class="col-span-1 text-center text-gray-600 pt-1">{{ index + 1 }}</div>
                
                <!-- 设备类型-型号 -->
                <div class="col-span-3 pt-1">
                  <div class="font-medium text-center text-gray-900">{{ deviceTypes[Number(device.type)-1]?.deviceTypeName }}-{{ device.model }}</div>
                </div>
                
                <!-- 网关ID -->
                <div class="col-span-4 text-center pt-1">
                  <span class="text-gray-600 break-all leading-relaxed">{{ device.gatewayId || '-' }}</span>
                </div>
                
                <!-- IMEI -->
                <div class="col-span-3 text-center pt-1">
                  <span class="text-gray-900 font-medium break-all leading-relaxed inline-block">
                    {{ device.imei || '-' }}
                  </span>
                </div>
                
                <!-- 厂商 -->
                <div class="col-span-2 text-center text-gray-600 pt-1">{{ device.manufacturer }}</div> 
                
                <!-- 设备状态 -->
                <div class="col-span-2 text-center pt-1">
                  <span 
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusBadgeClass(device.status)"
                  >
                    <span 
                      class="w-1.5 h-1.5 rounded-full mr-1.5"
                      :style="{ backgroundColor: getStatusColor(device.status) }"
                    ></span>
                    {{ getStatusText(device.status) }}
                  </span>
                </div>
                
                <!-- 安装区域 -->
                <div class="col-span-2 text-center pt-1">
                  <span v-if="device.address" class="text-gray-600">{{ device.address }}</span>
                  <!-- <button v-else @click="bindArea(device)" class="text-[#2E54EB] hover:text-[#1e3fcf]">绑定</button> -->
                </div>
                
                <!-- 安装时间 -->
                <div class="col-span-3 text-center text-gray-600 pt-1">
                  {{device.installationTime ? convertToLocalTime(device.installationTime) :'-' }}
                </div>
                
                <!-- 操作 -->
                <div class="col-span-3 text-center pt-1">
                  <div class="relative inline-block text-left">
                    <button 
                      @click="toggleDropdown(device.serialNumber)"
                      class="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
                    >
                      更多
                      <svg class="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                      </svg>
                    </button>
                    
                    <!-- 下拉菜单 -->
                    <div 
                      v-if="activeDropdown === device.serialNumber"
                      :class="[
                        'absolute right-0 z-50 w-36 bg-white border border-gray-200 rounded-md shadow-xl',
                        getDropdownPosition(index)
                      ]"
                    >
                      <div class="py-1">
                        <button 
                          @click="handleEdit(device)"
                          class="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          编辑
                        </button>
                        <button 
                          @click=" handleDelete(device)"
                          class="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {{ '删除设备' }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页器 -->
      <div class="flex items-center justify-between bg-white px-4 py-3 border border-gray-200 rounded-lg">
        <div class="flex items-center">
          <span class="text-sm text-gray-700">
            共 {{ total }} 条记录，每页显示 {{ pageSize }} 条
          </span>
        </div>
        
        <div class="flex items-center space-x-2">
          <button 
            @click="handleCurrentChange(pageNum - 1)"
            :disabled="pageNum <= 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一页
          </button>
          
          <div class="flex space-x-1">
            <button 
              v-for="page in visiblePages" 
              :key="page"
              @click="handleCurrentChange(page)"
              :class="[
                'px-3 py-1 text-sm border rounded',
                page === pageNum 
                  ? 'border-[#2E54EB] bg-[#2E54EB] text-white' 
                  : 'border-gray-300 hover:bg-gray-50'
              ]"
            >
              {{ page }}
            </button>
          </div>
          
          <button 
            @click="handleCurrentChange(pageNum + 1)"
            :disabled="pageNum >= totalPages"
            class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            下一页
          </button>
        </div>
      </div>
    </div>

    <!-- 新增设备模态框 -->
    <NewdModal 
      v-model:visible="showAddModal"
      :deviceTypes="deviceTypes"
      :selectAreas = "getSelectableParentNodes()"
      @confirm="handleAddConfirm"
    />

    <!-- 编辑设备模态框 -->
    <EditDeviceModal
      v-model:visible="showEditModal"
      :deviceTypes="deviceTypes"
      :selectAreas = "getSelectableParentNodes()"
      :device="editingDevice"
      @confirm="handleEditConfirm"
      @cancel="handleEditCancel"
    />

    <!-- 批量导入设备模态框 -->
    <!-- <ImportDeviceModal 
      v-model:visible="showImportModal"
      @confirm="handleImportConfirm"
      @cancel="handleImportCancel"
    /> -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import DeviceCard from '../../components/DeviceCard.vue'
import NewdModal from '../../components/NewdModal.vue'
import EditDeviceModal from '../../components/EditDeviceModal.vue'
import {convertToLocalTime} from '../../utils/auth'
import { 
  getDeviceList, 
  createDevice, 
  updateDevice, 
  deleteDevice,
  getDeviceType,
} from '../../api/device/device'
import type { 
  Device, 
  DeviceType,
  DeviceListParams, 
  CreateDeviceParams,
  UpdateDeviceParams
} from '../../api/device/type'
import { DeviceArea } from '@/api/cameratree/type'
import { getCameraTree } from '@/api/cameratree/cameratree'
import { useEnvStore } from '@/store/environment'

// 使用API中的Device类型定义

//api数据获取
const devices = ref<Device[]>([])
const deviceTypes = ref<DeviceType[]>([])
const deviceTreeAreas = ref<DeviceArea[]>([]);

// 响应式数据
const searchKeyword = ref('')
const deviceTypeFilter = ref<number>()
const viewType = ref('card')
const statusFilter = ref('')
const activeDropdown = ref<string | null>(null)
const pageSize = ref(9)
const pageNum = ref(1)
const total = ref(0)
const showAddModal = ref(false)
const showEditModal = ref(false)
const editingDevice = ref<Device | null>(null)
// const showImportModal = ref(false)
const loading = ref(false)
const error = ref('')


//暂时未使用
const protocolFilter = ref('')

// 设备列表数据 - 从API获取
const fetchDeviceList = async () => {
  try {
    loading.value = true
    error.value = ''
    const params: DeviceListParams = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      serialNumber: searchKeyword.value || undefined,
      deviceType: deviceTypeFilter.value,
      deviceStatus: statusFilter.value || undefined,
      // protocol: protocolFilter.value || undefined
    }
    const response = await getDeviceList(params)
    // request工具已经自动解包了data字段，所以直接使用response
    devices.value = response.records
    // console.log(response.records,'=======response.records========')
    total.value = response.total

  } catch (err) {
    error.value = '获取设备列表失败'
    console.error(' 获取设备列表失败:', err)
  } finally {
    loading.value = false
  }
}
//获取设备安装区域
const getAreas = async()=>{
  loading.value = true
  try{
    const res = await getCameraTree()
    deviceTreeAreas.value = res
  }catch (err) {
    error.value = '获取设备安装区域失败'
    console.error(' 获取设备安装区域失败:', err)
  }finally{
    loading.value = false
  }
}

const getSelectableParentNodes = () => {
  const result: Array<{ id: string; name: string; level: number }> = [];
  const flatten = (areas: DeviceArea[], level: number = 0) => {
    areas.forEach(area => {
        result.push({
          id: area.id,
          name: area.groupName,
          level
        });
      // 递归处理子区域
      if (area.children) {
        flatten(area.children, level + 1);
      }
    }); 
  };

  // 从根区域开始处理
  flatten(deviceTreeAreas.value);
  return result;
};

//获取设备类型
const getDeviceTyps = async()=>{
  loading.value = true
  try{
    const res = await getDeviceType()
    deviceTypes.value = res
  }catch (err) {
    error.value = '获取设备类型失败'
    console.error(' 获取设备类型失败:', err)
  }finally{
    loading.value = false
  }
}

// 计算属性 - 直接使用从API获取的数据（筛选和分页都在服务端完成）
const filteredDevices = computed(() => {
  
  return devices.value
})
// const filteredDeviceTypes = computed(() => {
//   return deviceTypes.value
// })


const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, pageNum.value - 2)
  const end = Math.min(totalPages.value, pageNum.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// 方法

const getStatusColor = (status: string) => {
  switch (status) {
    case '1': return '#52c41a'
    case '0': return '#ff4d4f'
    case 'null': return '#d9d9d9'
    default: return '#d9d9d9'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case '1': return '正常'
    case '0': return '离线'
    case 'null': return '未安装'
    default: return '未知'
  }
}

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case '1': return 'bg-green-100 text-green-800'
    case '0': return 'bg-red-100 text-red-800'
    case 'null': return 'bg-yellow-100 text-yellow-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getDropdownPosition = (index: number) => {
  // 如果只有1个设备时的特殊处理
  if (filteredDevices.value.length === 1) {
    // 单个设备时，优先向下显示，如果空间不够则向上
    return 'top-full mt-1 single-device'
  }
  
  // 如果有2个设备时的特殊处理
  if (filteredDevices.value.length === 2) {
    if (index === 0) {
      // 第一个设备：菜单向下
      return 'top-full mt-1'
    } else if (index === 1) {
      // 第二个设备：菜单向上
      return 'bottom-full mb-1'
    }
  }
  
  // 其他情况使用原来的逻辑：根据位置自动判断
  return index >= filteredDevices.value.length - 2 ? 'bottom-full mb-1' : 'top-full mt-1'
}

const addDevice = () => {
  showAddModal.value = true
}
//添加
const handleAddConfirm = async (device: Device) => {
  try {
    const createData: CreateDeviceParams = {
      serialNumber:  device.serialNumber,
      gatewayId:device.gatewayId,
      imei: device.imei,
      type: device.type,
      manufacturer: device.manufacturer,
      model: device.model,
      bindGroupId: device.bindGroupId,
      bindCameraId: device.bindCameraId,
      installationTime: device.installationTime,
      procurementTime: device.procurementTime,
    }
    await createDevice(createData)
    await fetchDeviceList() // 重新获取列表
  } catch (err) {
    console.error('创建设备失败:', err)
    alert('创建设备失败，请重试')
  }
}

// const importDevices = () => {
//   showImportModal.value = true
// }

//批量添加
// const handleImportConfirm = async (importedDevices: Device[]) => {
//   try {
//     let successCount = 0
//     let failedCount = 0
    
//     // 循环调用createDevice接口批量添加设备
//     for (const device of importedDevices) {
//       try {
//         const createData: CreateDeviceParams = {
//           serialNumber: device.serialNumber,
//           gatewayId: device.gatewayId,
//           imei: device.imei,
//           type: device.type,
//           manufacturer: device.manufacturer,
//           model: device.model,
//           bindGroupId: device.bindGroupId,
//           bindCameraId: device.bindCameraId,
//           installationTime: device.installationTime,
//           procurementTime: device.procurementTime,
//         }
        
//         await createDevice(createData)
//         successCount++
//       } catch (error) {
//         console.error(`添加设备失败: ${device.gatewayId}`, error)
//         failedCount++
//       }
//     }
    
//     // 重新获取设备列表
//     await fetchDeviceList()
    
//     // 显示导入结果
//     alert(`设备导入完成！成功: ${successCount} 个，失败: ${failedCount} 个`)
    
//   } catch (err) {
//     console.error('导入设备失败:', err)
//     alert('导入设备失败，请重试')
//   }
//   showImportModal.value = false
// }

// const handleImportCancel = () => {
//   showImportModal.value = false
// }


const handleSearch = () => {
  pageNum.value = 1
}

const statusChange = () => {
  pageNum.value = 1
}

//根据类型筛选设备
const setDeviceTypeFilter = async (type?: number) => {
  deviceTypeFilter.value = type
  fetchDeviceList()
  pageNum.value = 1
}
const envStore = useEnvStore()

// const setProtocolFilter = (protocol: string) => {
//   protocolFilter.value = protocol
//   pageNum.value = 1
// }

const toggleDropdown = (deviceId: string) => {
  activeDropdown.value = activeDropdown.value === deviceId ? null : deviceId
}

const handleEdit = (device: Device) => {
  editingDevice.value = device
  showEditModal.value = true
  activeDropdown.value = null
}

const handleDelete = async (device: Device) => {
  if (confirm(`确认删除设备 "${device.type}-${device.model}" (序列号: ${device.serialNumber}) 吗？`)) {
    try {
      await deleteDevice({
        id:device.id
      })
      await fetchDeviceList() // 重新获取列表
      alert('删除设备成功')
    } catch (err) {
      console.error('删除设备失败:', err)
      alert('删除设备失败，请重试')
    }
  }
  activeDropdown.value = null
}

//编辑设备
const handleEditConfirm = async (updatedDevice: UpdateDeviceParams) => {
  try {
    if (editingDevice.value) {
      const updateData: UpdateDeviceParams = {
        id: editingDevice.value.id,
        serialNumber: updatedDevice.serialNumber,
        gatewayId: updatedDevice.gatewayId,
        imei: updatedDevice.imei,
        manufacturer: updatedDevice.manufacturer,
        type: updatedDevice.type,
        model: updatedDevice.model,
        bindGroupId:updatedDevice.bindGroupId,
        bindCameraId:updatedDevice.bindCameraId,
        installationTime: updatedDevice.installationTime,
        procurementTime:updatedDevice.procurementTime,
        status: updatedDevice.status,
      }
      
      await updateDevice(updateData)
      await fetchDeviceList() // 重新获取列表
    }
  } catch (err) {
    console.error('更新设备失败:', err)
    alert('更新设备失败，请重试')
  }
  editingDevice.value = null
}

const handleEditCancel = () => {
  editingDevice.value = null
}

// const bindArea = (_device: Device) => {
//   // TODO: 实现绑定区域功能
//   activeDropdown.value = null
// }

// const unbindArea = (_device: Device) => {
//   // TODO: 实现解绑区域功能
//   activeDropdown.value = null
// }

// const editInstallation = (_device: Device) => {
//   // TODO: 实现编辑安装点功能
//   activeDropdown.value = null
// }

const handleCurrentChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    pageNum.value = page
  }
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event: Event) => {
  if (!event.target) return
  const target = event.target as Element
  
  // 检查点击的是否是"更多"按钮
  const moreButton = target.closest('button')
  const isMoreButton = moreButton && moreButton.textContent?.includes('更多')
  
  // 检查点击的是否是下拉菜单内容
  const isDropdownMenu = target.closest('.absolute.right-0.z-50.w-36')
  
  // 如果点击的不是"更多"按钮也不是菜单内容，则关闭菜单
  if (!isMoreButton && !isDropdownMenu) {
    activeDropdown.value = null
  }
}

// 监听筛选条件变化
watch([searchKeyword, deviceTypeFilter, statusFilter, protocolFilter, pageNum], () => {
  fetchDeviceList()
}, { deep: true })

//组件挂载时
onMounted(async () => {
  if(envStore.globalSearch){
    searchKeyword.value = envStore.globalSearch
    envStore.globalSearch = ''
  }
  document.addEventListener('click', handleClickOutside)
  await getDeviceTyps() //加载设备类型分类
  await fetchDeviceList() // 初始加载设备列表
  await getAreas() //获取设备绑定区域

})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* 确保下拉菜单在正确的层级显示 */
.relative {
  position: relative;
}

/* 下拉菜单高优先级显示 */
.z-50 {
  z-index: 50 !important;
}



/* 平滑过渡效果 */
.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* 顶部操作栏白色容器 */
.operation-container {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;
}

/* 顶部操作栏 */
.operation-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.btn-group {
  display: flex;
  gap: 15px;
}

/* 增大按钮尺寸 */
.el-button {
  padding: 10px 20px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 15px;
}

.el-button.primary {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.el-button.success {
  background-color: #13c2c2;
  color: #fff;
  border-color: #13c2c2;
}

.el-button.danger {
  background-color: #ff4d4f;
  color: #fff;
  border-color: #ff4d4f;
}

.el-button:hover {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 15px;
}

.el-select {
  padding: 8px 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  background-color: #fff;
  font-size: 15px;
}

.el-input {
  padding: 8px 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  width: 220px;
  font-size: 15px;
}

.el-input::placeholder {
  color: #c0c4cc;
}

.el-button.search {
  border-left: none;
  border-radius: 0 8px 8px 0;
  color: #1890ff;
  border-color: #dcdfe6;
  padding: 8px 15px;
  background-color: #fff;
}

.el-icon {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

/* 标签筛选栏 - 分两行显示 */
.tab-container {
  padding-top: 12px;
  border-top: 1px solid #f0f2f5;
}

.tab-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.el-tag {
  padding: 6px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  cursor: pointer;
  background-color: #fff;
  transition: all 0.3s;
  font-size: 14px;
}

.el-tag.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.el-tag:hover:not(.active) {
  background-color: #f5f7fa;
}

/* 单个设备时的下拉菜单特殊样式 */
.single-device {
  /* 确保下拉菜单完全可见 */
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: 0;
  margin: 0 !important;
  max-height: none;
  /* 增加z-index确保在最顶层 */
  z-index: 9999 !important;
}
</style>
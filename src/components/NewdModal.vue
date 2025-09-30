<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen px-4">
      <!-- 遮罩层 -->
      <div class="fixed inset-0 bg-black opacity-50" @click="handleCancel"></div>
      
      <!-- 模态框内容 -->
      <div class="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
        <!-- 标题栏 -->
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-800">新增设备</h3>
          <button @click="handleCancel" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <!-- 表单内容 -->
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- 序列号 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">序列号 <span class="text-red-500">*</span></label>
              <input 
                v-model="formData.serialNumber"
                type="text" 
                placeholder="请输入序列号"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <!-- 网关ID -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">网关ID <span class="text-red-500">*</span></label>
              <input 
                v-model="formData.gatewayId"
                type="text" 
                placeholder="请输入网关ID"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <!-- IMEI -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">IMEI <span class="text-red-500">*</span></label>
              <input 
                v-model="formData.imei"
                type="text" 
                placeholder="请输入设备名称IMEI"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <!-- 设备类型 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">设备类型 <span class="text-red-500">*</span></label>
              <select 
                v-model="formData.type"
                placeholder="请选择设备类型"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option v-for="type in props.deviceTypes" :value="String(type.id)">{{type.deviceTypeName}}</option>
              </select>
            </div>
            
            <!-- 设备型号 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">设备型号 <span class="text-red-500">*</span></label>
              <input 
                v-model="formData.model"
                type="text" 
                placeholder="请输入设备型号"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <!-- 设备绑定区域 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">绑定区域 <span class="text-red-500">*</span></label>
              <select v-model="formData.bindGroupId"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option v-for="node in selectAreas" :key="node.id" :value="node.id">
                  {{ '　'.repeat(node.level || 0) }}{{ node.name }}
                </option>
              </select>
            </div>

            <!-- 设备绑定摄像头 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">绑定摄像头 <span class="text-red-500">*</span></label>
              <select v-model="formData.bindCameraId "
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option v-if="cameras?.length !== 0" v-for="camera in cameras" :key="camera.id" :value="camera.id">
                  {{ camera.cameraName }}
                </option>
                <option v-else>该区域暂未添加摄像头</option>
              </select>
            </div>

            <!-- 厂商 -->
             <div>
               <label class="block text-sm font-medium text-gray-700 mb-2">厂商 <span class="text-red-500">*</span></label>
               <input 
                 v-model="formData.manufacturer"
                 type="text" 
                 placeholder="请输入厂商名称"
                 class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                 required
               />
             </div>
            
            <!-- 采购日期 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">采购日期</label>
              <input 
                v-model="formData.procurementTime"
                type="date" 
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <!-- 安装区域 -->
          <!-- <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">安装区域</label>
            <select v-model="formData.installationArea"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option v-for="node in 1" :key="node.id" :value="node.id">
                  {{ '　'.repeat(node.level || 0) }}{{ node.name + node.id }}
                </option>
            </select>
          </div> -->
          <!-- <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">安装区域</label>
            <input 
              v-model="formData.installationArea"
              type="text" 
              placeholder="请输入安装区域"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div> -->
          
          <!-- 按钮组 -->
          <div class="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button 
              type="button"
              @click="handleCancel"
              class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button 
              type="submit"
              :disabled="!isFormValid"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              确认添加
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {  reactive, computed, onMounted, watch , ref} from 'vue'
import type { Device, DeviceType } from '../api/device/type'
// import { getDeviceArea } from '../api/device/device'
import { convertToISOFormat } from '@/utils/auth'
import { getCameraData } from '@/api/cameratree/cameratree'

// Props 定义
interface Props {
  visible: boolean
  deviceTypes:DeviceType[]
  selectAreas:any
}

// Events 定义
interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', device: Device): void
  (e: 'cancel'): void
}

interface camera {
  id: number,
  cameraName: string,
  cameraType: string,
  cameraSn: string,
  cameraGroupId: number
}
// api数据
const cameras = ref<camera[]>()

const props = defineProps<Props>()

const emit = defineEmits<Emits>()

onMounted(()=>{
  console.log(props.deviceTypes,'=====deviceTypes====')
})


// 表单数据 - 使用部分Device字段
const formData = reactive({
  serialNumber: '',
  gatewayId: '',
  imei: '',
  type: '',
  model: '',
  bindGroupId: 0,
  bindCameraId: 0,
  manufacturer: '',
  status: 'disabled'as const,
  installationArea: '',
  installationTime: '',
  procurementTime: '',
  groupName: '',
  protocol: ''
})

// 表单验证
const isFormValid = computed(() => {
  return formData.serialNumber.trim() !== '' &&
         formData.gatewayId.trim() !== '' &&
         formData.imei.trim() !== '' &&
         formData.type.trim() !== '' &&
         formData.model.trim() !== '' &&
         formData.manufacturer.trim() !== ''
})

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    serialNumber: '',
    gatewayId: '',
    imei: '',
    deviceType: '',
    model: '',
    bindGroupId: 0,
    bindCameraId: 0,
    purchaseDate: '',
    manufacturer: '',
    status: 'disabled',
    // installationArea: '',
    installationTime: '',
    procurementTime: '',
    groupName: '',
    protocol: ''
  })
}

//监听选择区域，筛选摄像头
watch(() => formData.bindGroupId, () => {
  getCameras()
})

//获取摄像头数据
const getCameras = async()=>{
  try{
    const params = {
      groupId:formData.bindGroupId
    }
    const res = await getCameraData(params)
    if(!res.msg){
      cameras.value = res
    }else{
      cameras.value = []
    }
  }catch (err) {
    console.error(' 摄像头:', err)
  }
}

// 处理提交
const handleSubmit = () => {
  if (isFormValid.value) {
    // 设置安装时间为当前时间
    
    if (formData.bindGroupId && !formData.installationTime) {
      const time = new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
      formData.installationTime = convertToISOFormat(time)
    }
    
    // 创建完整的Device对象
    const deviceData: Device = {
      id: 0, // 新设备ID由后端生成
      serialNumber: formData.serialNumber,
      gatewayId: formData.gatewayId,
      manufacturer: formData.manufacturer,
      imei: formData.imei,
      type: formData.type,
      model: formData.model,
      bindGroupId: formData.bindGroupId,
      bindCameraId: formData.bindCameraId,
      installationTime: formData.installationTime,
      procurementTime: formData.procurementTime +'T00:00:00',
      groupName: formData.groupName,
      address: formData.installationArea || '',
      status: formData.status as 'online' | 'offline' | 'disabled' | 'maintenance',
      // name: `${formData.deviceType}-${formData.model}`,
      // code: formData.serialNumber,
      // installationArea: formData.installationArea,
      // purchaseDate: formData.purchaseDate,
      // protocol: formData.protocol,
      // lastOnline: new Date().toISOString().replace('T', ' ').substring(0, 19),
      // createTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      // updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }
    
    emit('confirm', deviceData)
    resetForm()
    emit('update:visible', false)
  }
}

// 处理取消
const handleCancel = () => {
  resetForm()
  emit('cancel')
  emit('update:visible', false)
}
</script>

<style scoped>
/* 确保模态框在最顶层 */
.fixed {
  position: fixed;
}
/* 滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 过渡动画 */
.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* 表单焦点样式 */
input:focus, select:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
</style>
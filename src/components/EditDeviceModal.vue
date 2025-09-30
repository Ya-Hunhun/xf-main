<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen px-4">
      <!-- 遮罩层 -->
      <div class="fixed inset-0 bg-black opacity-50" @click="handleCancel"></div>

      <!-- 模态框内容 -->
      <div class="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">编辑设备</h3>
          <button @click="handleCancel" class="text-gray-400 hover:text-gray-600 transition-colors">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- 序列号 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                序列号 <span class="text-red-500">*</span>
              </label>
              <input v-model="formData.serialNumber" type="text" required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="请输入设备序列号" />
            </div>

            <!-- 网关ID -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                网关ID <span class="text-red-500">*</span>
              </label>
              <input v-model="formData.gatewayId" type="text" required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="请输入网关ID" />
            </div>

            <!-- IMEI -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                IMEI <span class="text-red-500">*</span>
              </label>
              <input v-model="formData.imei" type="text" required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="请输入IMEI" />
            </div>

            <!-- 设备类型 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                设备类型 <span class="text-red-500">*</span>
              </label>
              <select v-model="formData.type" required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors">
                <option v-for="type in props.deviceTypes" :value="String(type.id)">{{type.deviceTypeName}}</option>
              </select>
            </div>

            <!-- 设备型号 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                设备型号 <span class="text-red-500">*</span>
              </label>
              <input v-model="formData.model" type="text" required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="请输入设备型号" />
            </div>

            <!-- 厂商 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                厂商 <span class="text-red-500">*</span>
              </label>
              <input v-model="formData.manufacturer" type="text" required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="请输入厂商名称" />
            </div>

            <!-- 设备状态 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                绑定摄像头
              </label>
              <select v-model="formData.bindCameraId "
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option v-if="cameras?.length !== 0" v-for="camera in cameras" :key="camera.id" :value="camera.id">
                  {{ camera.cameraName }}
                </option>
                <option v-else>该区域暂未添加摄像头</option>
              </select>
            </div>

            <!-- 设备状态 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                设备状态
              </label>
              <select v-model="formData.status"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors">
                <option value="0">在线</option>
                <option value="1">离线</option>
                <!-- <option value="1">未安装</option> -->
              </select>
            </div>

            <!-- 采购日期 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                采购日期
              </label>
              <input v-model="formData.procurementTime" type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" />
            </div>

            <!-- 安装区域 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                安装区域
              </label>
              <select v-model="formData.bindGroupId"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option v-for="node in selectAreas" :key="node.id" :value="node.id">
                  {{ '　'.repeat(node.level || 0) }}{{ node.name }}
                </option>
              </select>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button type="button" @click="handleCancel"
              class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              取消
            </button>
            <button type="submit"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              保存修改
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { Device, DeviceType, UpdateDeviceParams } from '../api/device/type'
import { getCameraData } from '@/api/cameratree/cameratree'

interface camera {
  id: number,
  cameraName: string,
  cameraType: string,
  cameraSn: string,
  cameraGroupId: number
}

// Props
interface Props {
  visible: boolean
  device?: Device | null
  deviceTypes:DeviceType[]
  selectAreas:any
}

const props = defineProps<Props>()

// Events
const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [device: UpdateDeviceParams]
  cancel: []
}>()



// 表单数据 - 使用部分Device字段
const formData = reactive({
  id: 0,
  serialNumber: '',
  gatewayId: '',
  manufacturer: '',
  imei: '',
  type: '',
  model: '',
  bindGroupId: 0,
  bindCameraId: 0,
  installationTime: '',
  procurementTime: '',
  groupName: '',
  address: '',
  status: '',
})



//获取摄像头
const cameras = ref<camera[]>()

const getCameras = async (bindGroupId:number) => {
  try {
    const res = await getCameraData({
      groupId:bindGroupId
    })
    if (!res.msg) {
      cameras.value = res
    } else {
      cameras.value = []
    }
  } catch (err) {
    console.error(' 摄像头:', err)
  }
}

//监听选择区域，筛选摄像头
watch(() => formData.bindGroupId, () => {
  getCameras(formData.bindGroupId)
  console.log(cameras)
})

// 监听 device prop 变化，初始化表单数据
watch(() => props.device, (newDevice) => {

  if (newDevice) {
    getCameras(newDevice.bindGroupId)
    Object.assign(formData, {
      id: newDevice.id,
      serialNumber: newDevice.serialNumber,
      gatewayId: newDevice.gatewayId || '',
      manufacturer: newDevice.manufacturer,
      imei: newDevice.imei || '',
      type: newDevice.type,
      model: newDevice.model,
      bindGroupId:newDevice.bindGroupId,
      bindCameraId:newDevice.bindCameraId,         //绑定摄像头
      installationTime: newDevice.installationTime || '',
      procurementTime:newDevice.procurementTime || '',
      groupName:newDevice.groupName,
      address:newDevice.address,
      status: newDevice.status,
    })
  }
}, { immediate: true })


// 提交表单
const handleSubmit = () => {
  // 验证必填字段
  if (!formData.serialNumber || !formData.gatewayId || 
      !formData.imei || !formData.type || 
      !formData.model || !formData.manufacturer) {
    alert('请填写所有必填字段')
    return
  }

  // 创建完整的Device对象
  const deviceData: UpdateDeviceParams = {
    ...formData,
  }
  
  emit('confirm', deviceData)
  emit('update:visible', false)
}

// 取消操作
const handleCancel = () => {
  emit('cancel')
  emit('update:visible', false)
}

</script>

<style scoped>
/* 模态框样式已经通过 Tailwind 类实现 */
</style> 
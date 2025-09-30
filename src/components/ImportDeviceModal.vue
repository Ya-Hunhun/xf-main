<template>
  <div 
    v-if="visible" 
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    @click="handleCancel"
  >
    <div 
      class="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] flex flex-col"
      @click.stop
    >
      <!-- 模态框头部 -->
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <h3 class="text-lg font-semibold text-gray-900">批量导入设备</h3>
        <button 
          @click="handleCancel"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- 模态框内容 -->
      <div class="flex-1 overflow-hidden">
        <div class="p-6">
          <!-- 步骤指示器 -->
          <div class="mb-6">
            <div class="flex items-center">
              <div class="flex items-center text-blue-600">
                <div class="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full text-white text-sm font-medium">
                  1
                </div>
                <span class="ml-2 text-sm font-medium">选择文件</span>
              </div>
              <div class="flex-1 h-px bg-gray-200 mx-4"></div>
              <div class="flex items-center" :class="step >= 2 ? 'text-blue-600' : 'text-gray-400'">
                <div class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium" 
                     :class="step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'">
                  2
                </div>
                <span class="ml-2 text-sm font-medium">数据预览</span>
              </div>
              <div class="flex-1 h-px bg-gray-200 mx-4"></div>
              <div class="flex items-center" :class="step >= 3 ? 'text-blue-600' : 'text-gray-400'">
                <div class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium"
                     :class="step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'">
                  3
                </div>
                <span class="ml-2 text-sm font-medium">导入完成</span>
              </div>
            </div>
          </div>

          <!-- 第一步：文件上传 -->
          <div v-if="step === 1" class="space-y-4">
            <!-- 模板下载 -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div class="flex items-start">
                <div class="flex-shrink-0">
                  <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <h4 class="text-sm font-medium text-blue-800">导入说明</h4>
                  <div class="mt-1 text-sm text-blue-700">
                    <p>请先下载模板文件，按照模板格式填写设备信息后上传。</p>
                    <button 
                      @click="downloadTemplate"
                      class="mt-2 inline-flex items-center text-blue-600 hover:text-blue-500"
                    >
                      <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      下载Excel模板
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 文件上传区域 -->
            <div 
              class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
              :class="{ 'border-blue-400 bg-blue-50': dragOver }"
              @drop="handleDrop"
              @dragover.prevent="dragOver = true"
              @dragleave="dragOver = false"
            >
              <input 
                ref="fileInput"
                type="file" 
                class="hidden" 
                accept=".xlsx,.xls,.csv"
                @change="handleFileSelect"
              >
              <div class="space-y-2">
                <svg class="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <div class="text-gray-600">
                  <p class="text-lg">拖拽文件到此处，或</p>
                  <button 
                    @click="($refs.fileInput as HTMLInputElement)?.click()" 
                    class="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
                  >
                    选择文件
                  </button>
                </div>
                <p class="text-sm text-gray-500">支持 .xlsx, .xls, .csv 格式</p>
              </div>
            </div>

            <!-- 已选择的文件信息 -->
            <div v-if="selectedFile" class="bg-gray-50 rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <svg class="w-8 h-8 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" />
                  </svg>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-gray-900">{{ selectedFile.name }}</p>
                    <p class="text-sm text-gray-500">{{ formatFileSize(selectedFile.size) }}</p>
                  </div>
                </div>
                <button 
                  @click="removeFile"
                  class="text-gray-400 hover:text-gray-600"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 第二步：数据预览 -->
          <div v-if="step === 2" class="space-y-4">
            <div class="flex items-center justify-between">
              <h4 class="text-lg font-medium text-gray-900">数据预览</h4>
              <div class="text-sm text-gray-500">
                共 {{ previewData.length }} 条记录
                <span v-if="validRecords < previewData.length" class="text-red-600 ml-2">
                  ({{ validRecords }} 条有效，{{ previewData.length - validRecords }} 条错误)
                </span>
              </div>
            </div>

            <!-- 错误提示 -->
            <div v-if="errors.length > 0" class="bg-red-50 border border-red-200 rounded-lg p-4">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <h4 class="text-sm font-medium text-red-800">发现 {{ errors.length }} 个错误</h4>
                  <div class="mt-2 text-sm text-red-700">
                    <ul class="list-disc pl-5 space-y-1">
                      <li v-for="error in errors.slice(0, 5)" :key="error">{{ error }}</li>
                      <li v-if="errors.length > 5" class="text-red-600">还有 {{ errors.length - 5 }} 个错误...</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- 数据表格预览 -->
            <div class="border border-gray-200 rounded-lg overflow-hidden">
              <div class="overflow-x-auto max-h-96">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">序列号</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">设备类型</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">设备型号</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IMEI</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">厂商</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">协议类型</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="(record, index) in previewData" :key="index" :class="record.valid ? '' : 'bg-red-50'">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center">
                          <svg v-if="record.valid" class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                          </svg>
                          <svg v-else class="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                          </svg>
                        </div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.serialNumber }}</td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.deviceType }}</td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.model }}</td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.imei }}</td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.manufacturer }}</td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.protocol }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 第三步：导入结果 -->
          <div v-if="step === 3" class="text-center space-y-4">
            <div class="flex items-center justify-center">
              <svg class="w-16 h-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900">导入完成！</h3>
            <p class="text-gray-600">
              成功导入 <span class="font-semibold text-green-600">{{ importResult.success }}</span> 条设备记录
              <span v-if="importResult.failed > 0" class="text-red-600">
                ，失败 {{ importResult.failed }} 条
              </span>
            </p>
            <div class="bg-gray-50 rounded-lg p-4 text-left">
              <h4 class="font-medium text-gray-900 mb-2">导入详情：</h4>
              <ul class="text-sm text-gray-600 space-y-1">
                <li>• 总记录数：{{ importResult.total }}</li>
                <li class="text-green-600">• 成功导入：{{ importResult.success }}</li>
                <li v-if="importResult.failed > 0" class="text-red-600">• 导入失败：{{ importResult.failed }}</li>
                <li v-if="importResult.skipped > 0" class="text-yellow-600">• 跳过重复：{{ importResult.skipped }}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- 模态框底部按钮 -->
      <div class="flex items-center justify-between px-6 py-4 border-t border-gray-200">
        <button 
          v-if="step > 1 && step < 3"
          @click="prevStep"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          上一步
        </button>
        <div v-else></div>

        <div class="flex space-x-3">
          <button 
            @click="handleCancel"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            {{ step === 3 ? '关闭' : '取消' }}
          </button>
          <button 
            v-if="step === 1"
            @click="parseFile"
            :disabled="!selectedFile || loading"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? '解析中...' : '下一步' }}
          </button>
          <button 
            v-if="step === 2"
            @click="importData"
            :disabled="validRecords === 0 || importing"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ importing ? '导入中...' : `导入 ${validRecords} 条记录` }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { createDevice } from '@/api/device/device';
import { ref, computed } from 'vue'
import * as XLSX from 'xlsx'

// Props
interface Props {
  visible: boolean
}

defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean]
  'confirm': [devices: any[]]
  'cancel': []
}>()

// 响应式数据
const step = ref(1)
const selectedFile = ref<File | null>(null)
const dragOver = ref(false)
const loading = ref(false)
const importing = ref(false)
const previewData = ref<any[]>([])
const errors = ref<string[]>([])
const importResult = ref({
  total: 0,
  success: 0,
  failed: 0,
  skipped: 0
})

// 计算属性
const validRecords = computed(() => {
  return previewData.value.filter(record => record.valid).length
})

// 方法
const handleCancel = () => {
  if (step.value === 3) {
    resetModal()
  }
  emit('update:visible', false)
  emit('cancel')
}

const resetModal = () => {
  step.value = 1
  selectedFile.value = null
  previewData.value = []
  errors.value = []
  importResult.value = { total: 0, success: 0, failed: 0, skipped: 0 }
}

const downloadTemplate = () => {
  // 创建模板数据
  const templateData = [
    {
      '序列号': 'SN001234567890',
      '设备类型': '摄像头',
      '设备型号': 'DS-2CD3T45D-I5',
      'IMEI': 'PcbpqWtBlbNli',
      '网关ID': 'GW001',
      '厂商': '海康威视',
      '采购日期': '2023-05-15',
      '安装区域': '入口区域',
      '安装日期': '2023-05-15'
    },
    {
      '序列号': 'SN001234567891',
      '设备类型': '传感器',
      '设备型号': 'SENSOR-001',
      'IMEI': 'Ppz4lMw27EHsp',
      '网关ID': 'GW002',
      '厂商': '华为',
      '采购日期': '2023-04-20',
      '安装区域': '监控中心',
      '安装日期': '2023-05-15'
    }
  ]

  // 创建工作簿
  const ws = XLSX.utils.json_to_sheet(templateData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '设备导入模板')

  // 下载文件
  XLSX.writeFile(wb, '设备导入模板.xlsx')
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0]
  }
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  dragOver.value = false
  
  if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
    selectedFile.value = event.dataTransfer.files[0]
  }
}

const removeFile = () => {
  selectedFile.value = null
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const parseFile = async () => {
  if (!selectedFile.value) return

  loading.value = true
  errors.value = []

  try {
    const data = await readFile(selectedFile.value)
    const workbook = XLSX.read(data, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(worksheet)

    // 验证和转换数据
    const validated = validateAndTransformData(jsonData)
    previewData.value = validated.data
    errors.value = validated.errors
    console.log(previewData.value,'======================previewData.value==================')
    step.value = 2
  } catch (error) {
    console.error('文件解析失败:', error)
    errors.value = ['文件解析失败，请检查文件格式是否正确']
  } finally {
    loading.value = false
  }
}

const readFile = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as ArrayBuffer)
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

const validateAndTransformData = (jsonData: any[]) => {
  const errors: string[] = []
  const data: any[] = []

  jsonData.forEach((row, index) => {
    const rowNumber = index + 2 // Excel行号从2开始（1是表头）
    const record: any = {
      valid: true,
      errors: []
    }

    // 必填字段验证
    const requiredFields = {
      '序列号': 'serialNumber',
      '设备类型': 'deviceType',
      '设备型号': 'model',
      'IMEI': 'imei',
      '网关ID': 'gatewayId',
      '厂商': 'manufacturer',
      '采购日期': 'purchaseDate',
      '协议类型': 'protocol'
    }

    Object.entries(requiredFields).forEach(([chineseKey, englishKey]) => {
      const value = row[chineseKey]
      if (!value || String(value).trim() === '') {
        record.errors.push(`第${rowNumber}行：${chineseKey}不能为空`)
        record.valid = false
      } else {
        record[englishKey] = String(value).trim()
      }
    })

    // 可选字段处理
    record.installationArea = row['安装区域'] ? String(row['安装区域']).trim() : ''
    record.installationTime = row['安装时间'] ? String(row['安装时间']).trim() : ''
    record.status = 'offline' // 默认状态为离线

    // 设备类型验证
    const validDeviceTypes = ['摄像头', '传感器', '网关']
    if (record.deviceType && !validDeviceTypes.includes(record.deviceType)) {
      record.errors.push(`第${rowNumber}行：设备类型必须是 ${validDeviceTypes.join('、')} 之一`)
      record.valid = false
    }

    // 协议类型验证
    const validProtocols = ['GB28181', 'ONVIF', 'RTMP', 'RTSP']
    if (record.protocol && !validProtocols.includes(record.protocol)) {
      record.errors.push(`第${rowNumber}行：协议类型必须是 ${validProtocols.join('、')} 之一`)
      record.valid = false
    }

    // 日期格式验证
    if (record.purchaseDate && !isValidDate(record.purchaseDate)) {
      record.errors.push(`第${rowNumber}行：采购日期格式不正确，请使用 YYYY-MM-DD 格式`)
      record.valid = false
    }

    if (record.errors.length > 0) {
      errors.push(...record.errors)
    }

    data.push(record)
  })

  return { data, errors }
}

const isValidDate = (dateString: string) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/
  if (!regex.test(dateString)) return false
  
  const date = new Date(dateString)
  return date instanceof Date && !isNaN(date.getTime())
}

const prevStep = () => {
  if (step.value > 1) {
    step.value--
  }
}

const importData = async () => {
  importing.value = true

  try {
    const validDevices = previewData.value.filter(record => record.valid)
    const result = {
      total: previewData.value.length,
      success: validDevices.length,
      failed: previewData.value.length - validDevices.length,
      skipped: 0
    }

    // 模拟导入过程
   const res =  await new createDevice()

    // 转换数据格式以匹配Device接口
    const devicesToImport = validDevices.map(record => ({
      serialNumber: record.serialNumber,
      gatewayId: record.gatewayId,
      imei: record.imei,
      deviceType: record.deviceType,
      model: record.model,
      purchaseDate: record.purchaseDate,
      manufacturer: record.manufacturer,
      status: record.status,
      installationArea: record.installationArea,
      installationTime: record.installationTime,
      protocol: record.protocol
    }))

    importResult.value = result
    step.value = 3

    // 通知父组件导入成功
    emit('confirm', devicesToImport)
  } catch (error) {
    console.error('导入失败:', error)
    errors.value = ['导入过程中发生错误，请重试']
  } finally {
    importing.value = false
  }
}
</script> 
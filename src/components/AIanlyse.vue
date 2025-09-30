<template>
<!-- AI分析区域 -->
<div class="bg-white rounded-xl shadow-card p-6 mb-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-800">AI行为分析</h3>
          <div class="flex items-center space-x-3">
            <div class="relative">
              <select 
                v-model="selectedTimeRange"
                @change="updateChart"
                class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm"
              >
                <option value="today">今日</option>
                <option value="week">本周</option>
                <option value="month">本月</option>
                <option value="year">全年</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                <i class="fa-solid fa-chevron-down text-xs"></i>
              </div>
            </div>
            <router-link to="/analyse" class="text-blue-600 text-sm hover:underline">查看详细报告</router-link>
          </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- AI分析统计 -->
          <div>
            <h4 class="text-sm font-medium text-gray-600 mb-4">行为分析统计</h4>
            <div class="h-64">
              <canvas ref="aiAnalysisChart"></canvas>
            </div>
            
            <!-- 统计数据 -->
            <div class="grid grid-cols-3 gap-4 mt-4">
              <div class="text-center p-3 bg-green-50 rounded-lg">
                <div class="text-lg font-semibold text-green-600">{{ stats.authorized }}</div>
                <div class="text-xs text-gray-500">授权人员</div>
              </div>
              <div class="text-center p-3 bg-red-50 rounded-lg">
                <div class="text-lg font-semibold text-red-600">{{ stats.unauthorized }}</div>
                <div class="text-xs text-gray-500">未授权人员</div>
              </div>
              <div class="text-center p-3 bg-blue-50 rounded-lg">
                <div class="text-lg font-semibold text-blue-600">{{ stats.total }}</div>
                <div class="text-xs text-gray-500">总检测次数</div>
              </div>
            </div>
          </div>
          
          <!-- 人员检测记录 -->
          <div>
            <div class="flex items-center justify-between mb-4">
              <h4 class="text-sm font-medium text-gray-600">人员检测记录</h4>
              <button 
                @click="refreshRecords"
                class="text-xs text-blue-600 hover:underline"
              >
                刷新记录
              </button> 
            </div>
            <div class="space-y-3 max-h-80 overflow-y-auto">
              <div 
                v-for="record in detectionRecords" 
                :key="record.id"
                :class="[
                  'flex items-center p-3 rounded-lg transition-colors',
                  record.isAuthorized 
                    ? 'bg-gray-50 hover:bg-gray-100' 
                    : 'bg-red-50 hover:bg-red-100 border border-red-200'
                ]"
              >
                <div 
                  :class="[
                    'w-12 h-12 rounded-lg flex items-center justify-center text-xs font-medium text-white',
                    record.isAuthorized 
                      ? 'bg-green-500' 
                      : 'bg-red-500'
                  ]"
                >
                  {{ record.isAuthorized ? '员工' : '访客' }}
                </div>
                <div class="ml-3 flex-1">
                  <div class="flex items-center justify-between">
                    <h5 class="text-sm font-medium text-gray-800">
                      {{ record.isAuthorized ? '授权人员' : '未授权人员' }}
                    </h5>
                  </div>
                  <p class="text-xs text-gray-500 mt-1">
                    {{ record.name }} • {{ record.employeeId || '访客' }}
                  </p>
                  <div class="flex items-center mt-2">
                    <span class="text-xs text-gray-500 flex items-center">
                      <i class="fa-regular fa-clock mr-1"></i> {{ record.time }}
                    </span>
                    <span class="mx-2 text-gray-300">|</span>
                    <span class="text-xs text-gray-500 flex items-center">
                      <i class="fa-solid fa-location-dot mr-1"></i> {{ record.location }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, BarController } from 'chart.js'
import { getDetectionRecords, getAIStats, getChartData } from '../api/aianlyse/aianlyse'
import type { DetectionRecord, AIStats, ChartData } from '../api/aianlyse/type'

// 注册Chart.js组件
ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, BarController)

// 响应式数据
const selectedTimeRange = ref('today')
const aiAnalysisChart = ref<HTMLCanvasElement>()
const chartInstance = ref<ChartJS | null>(null)
const isMounted = ref(false)
const loading = ref(false)
const updating = ref(false)

const stats = ref<AIStats>({
  authorized: 0,
  unauthorized: 0,
  total: 0
})

const detectionRecords = ref<DetectionRecord[]>([])
const chartData = ref<ChartData>({
  labels: [],
  data: []
})

// 加载数据
const loadData = async () => {
  if (loading.value) return
  loading.value = true
  
  try {
    const [records, statsData, chartDataResponse] = await Promise.all([
      getDetectionRecords(selectedTimeRange.value),
      getAIStats(selectedTimeRange.value),
      getChartData(selectedTimeRange.value)
    ])
    
    detectionRecords.value = records
    stats.value = statsData
    chartData.value = chartDataResponse
    
  } catch (error) {
    console.error('加载AI分析数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 初始化图表
const initChart = () => {
  if (!aiAnalysisChart.value || !isMounted.value || !chartData.value.labels.length) {
    return
  }

  try {
    if (chartInstance.value) {
      chartInstance.value.destroy()
      chartInstance.value = null
    }

    chartInstance.value = new ChartJS(aiAnalysisChart.value, {
    type: 'bar',
    data: {
        labels: chartData.value.labels,
      datasets: [{
        label: '检测次数',
          data: chartData.value.data,
        backgroundColor: [
          'rgba(22, 93, 255, 0.7)',
          'rgba(15, 198, 194, 0.7)',
          'rgba(0, 180, 42, 0.7)',
          'rgba(255, 125, 0, 0.7)',
          'rgba(245, 63, 63, 0.7)'
        ],
        borderColor: [
          'rgba(22, 93, 255, 1)',
          'rgba(15, 198, 194, 1)',
          'rgba(0, 180, 42, 1)',
          'rgba(255, 125, 0, 1)',
          'rgba(245, 63, 63, 1)'
        ],
        borderWidth: 1,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
  } catch (error) {
    console.error('初始化AI分析图表失败:', error)
  }
}

// 更新图表
const updateChart = async () => {
  if (!isMounted.value || updating.value) return
  
  updating.value = true

  try {
    await loadData()
    await nextTick()
    
    if (chartInstance.value) {
      chartInstance.value.destroy()
      chartInstance.value = null
    }
    
    if (chartData.value.labels.length > 0) {
      initChart()
    }
    
  } catch (error) {
    console.error('更新AI分析图表失败:', error)
  } finally {
    updating.value = false
  }
}

// 刷新记录
const refreshRecords = async () => {
  if (!isMounted.value || loading.value) return
  
  try {
    const records = await getDetectionRecords(selectedTimeRange.value)
    detectionRecords.value = records
  } catch (error) {
    console.error('刷新AI分析记录失败:', error)
  }
}



onMounted(async () => {
  isMounted.value = true
  
  try {
    await loadData()
    await nextTick()
    
    setTimeout(() => {
      if (isMounted.value) {
        initChart()
      }
    }, 100)
  } catch (error) {
    console.error('AI分析组件初始化失败:', error)
  }
})

onUnmounted(() => {
  isMounted.value = false
  
  if (chartInstance.value) {
    try {
      chartInstance.value.destroy()
    } catch (error) {
      console.error('销毁AI分析图表失败:', error)
    }
    chartInstance.value = null
  }
  
})
</script>
<style scoped>
/* 自定义滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
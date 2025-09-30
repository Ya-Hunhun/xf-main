<template>
  <main class="flex-1 p-6">
    <!-- 页面标题 -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">数据分析</h2>
        <p class="text-gray-500 mt-1">监控数据可视化图表</p>
      </div>
      <div class="mt-4 md:mt-0 flex items-center space-x-3">
        <select 
          v-model="selectedTimeRange"
          @change="updateCharts"
          class="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        >
          <option value="today">今天</option>
          <option value="week">本周</option>
          <option value="month">本月</option>
        </select>
        <button 
          @click="refreshPage"
          class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          <i class="fa fa-refresh mr-2"></i>
          刷新
        </button>
      </div>
    </div>

    <!-- 图表网格 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 overflow-visible">
      <!-- 事件类型饼图 -->
      <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            <i class="fa fa-pie-chart text-green-600 mr-2"></i>
            事件类型分布
          </h3>
          <span class="text-sm text-gray-500">{{ getTimeRangeText() }}统计</span>
        </div>
        <div class="h-96 relative overflow-visible pt-4 pb-8 flex items-center justify-center">
          <div class="w-full h-64">
            <canvas ref="pieChart" class="w-full h-full"></canvas>
          </div>
        </div>
      </div>

      <!-- 设备状态柱状图 -->
      <div class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            <i class="fa fa-bar-chart text-purple-600 mr-2"></i>
            设备状态统计
          </h3>
          <div class="flex items-center space-x-2">
            <span class="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">
              <div class="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
              在线: {{ deviceStatsData.online }}
            </span>
            <span class="inline-flex items-center px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full">
              <div class="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
              离线: {{ deviceStatsData.offline }}
            </span>
          </div>
        </div>
        <div class="h-96 relative overflow-visible pt-4 pb-8 flex items-center justify-center">
          <div class="w-full h-64">
            <canvas ref="barChart" class="w-full h-full"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div 
        v-for="stat in statistics" 
        :key="stat.id"
        class="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">{{ stat.label }}</p>
            <p class="text-2xl font-bold text-gray-900">{{ stat.value }}</p>
            <div class="flex items-center mt-2">
              <span 
                :class="[
                  'text-xs font-medium flex items-center',
                  stat.trend === 'up' ? 'text-green-600' : stat.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                ]"
              >
                <i 
                  :class="[
                    'fa mr-1',
                    stat.trend === 'up' ? 'fa-arrow-up' : stat.trend === 'down' ? 'fa-arrow-down' : 'fa-minus'
                  ]"
                ></i>
                {{ stat.change }}
              </span>
              <span class="text-xs text-gray-400 ml-2">{{ getComparisonText() }}</span>
            </div>
          </div>
          <div 
            :class="[
              'w-12 h-12 rounded-lg flex items-center justify-center',
              stat.bgColor
            ]"
          >
            <i :class="['fa text-xl', stat.icon, stat.iconColor]"></i>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted, computed } from 'vue'
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, DoughnutController, BarController } from 'chart.js'
import { getStatistics, getPieChartData, getBarChartData, getDeviceStats } from '../../api/shuju/shuju'
import type { statistics, PieChartData, BarChartData, DeviceStats } from '../../api/shuju/type'

// 注册 Chart.js 组件
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, DoughnutController, BarController)

// 响应式数据
const selectedTimeRange = ref('today')
const statisticsData = ref<statistics[]>([])
const pieChartData = ref<PieChartData[]>([])
const barChartData = ref<BarChartData>({
  labels: [],
  online: [],
  offline: []
})
const deviceStatsData = ref<DeviceStats>({
  online: 0,
  offline: 0,
})

// 固定的样式配置映射
const styleConfig: Record<string, {
  trend: 'up' | 'down' | 'stable'
  icon: string
  iconColor: string
  bgColor: string
}> = {
  alarm: {
    trend: 'up',
    icon: 'fa-bell',
    iconColor: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  device: {
    trend: 'up',
    icon: 'fa-microchip',
    iconColor: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  ai: {
    trend: 'up',
    icon: 'fa-brain',
    iconColor: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  rate: {
    trend: 'stable',
    icon: 'fa-chart-line',
    iconColor: 'text-orange-600',
    bgColor: 'bg-orange-100'
  }
}

// 计算增强后的统计数据（后端数据 + 前端固定样式）
const statistics = computed(() => {
  return statisticsData.value.map(item => ({
    ...item,
    ...styleConfig[item.id] || {
      trend: 'stable' as const,
      icon: 'fa-chart-bar',
      iconColor: 'text-gray-600',
      bgColor: 'bg-gray-100'
    }
  }))
})

// 图表引用
const pieChart = ref<HTMLCanvasElement | null>(null)
const barChart = ref<HTMLCanvasElement | null>(null)
const pieChartInstance = ref<ChartJS | null>(null)
const barChartInstance = ref<ChartJS | null>(null)
const isMounted = ref(false)

// 初始化饼图
const initPieChart = () => {
  if (!pieChart.value || !isMounted.value || !pieChartData.value.length) return
  
  try {
    // 如果已有实例，先销毁
    if (pieChartInstance.value) {
      pieChartInstance.value.destroy()
      pieChartInstance.value = null
    }
    
    const ctx = pieChart.value.getContext('2d')
    if (ctx) {
      pieChartInstance.value = new ChartJS(ctx, {
        type: 'doughnut',
        data: {
          labels: pieChartData.value.map(item => item.label),
          datasets: [{
            data: pieChartData.value.map(item => item.value),
            backgroundColor: pieChartData.value.map(item => item.color),
            borderColor: pieChartData.value.map(item => item.color),
            borderWidth: 0,
            hoverOffset: 8,
            hoverBorderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                boxWidth: 12,
                padding: 20,
                font: {
                  size: 12,
                  family: 'system-ui, -apple-system, sans-serif'
                },
                usePointStyle: true,
                pointStyle: 'circle'
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                label: function(context: any) {
                  const label = context.label || ''
                  const value = context.raw || 0
                  const total = context.dataset.data.reduce((acc: number, val: number) => acc + val, 0)
                  const percentage = Math.round((value / total) * 100)
                  return `${label}: ${value} (${percentage}%)`
                }
              }
            }
          },
          cutout: '65%'
        }
      })
    }
  } catch (error) {
    console.error('初始化饼图失败:', error)
  }
}

// 初始化柱状图
const initBarChart = () => {
  if (!barChart.value || !isMounted.value || !barChartData.value.labels.length) return
  
  try {
    // 如果已有实例，先销毁
    if (barChartInstance.value) {
      barChartInstance.value.destroy()
      barChartInstance.value = null
    }
    
    const ctx = barChart.value.getContext('2d')
    if (ctx) {
      const { labels, online, offline } = barChartData.value
      
      barChartInstance.value = new ChartJS(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: '在线设备',
              data: online,
              backgroundColor: 'rgba(16, 185, 129, 0.8)',
              borderColor: 'rgba(16, 185, 129, 1)',
              borderWidth: 1,
              borderRadius: 4,
              borderSkipped: false
            },
            {
              label: '离线设备',
              data: offline,
              backgroundColor: 'rgba(239, 68, 68, 0.8)',
              borderColor: 'rgba(239, 68, 68, 1)',
              borderWidth: 1,
              borderRadius: 4,
              borderSkipped: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                boxWidth: 12,
                padding: 20,
                font: {
                  size: 12,
                  family: 'system-ui, -apple-system, sans-serif'
                },
                usePointStyle: true,
                pointStyle: 'rect'
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                label: function(context: any) {
                  const label = context.dataset.label || ''
                  const value = context.raw || 0
                  return `${label}: ${value} 台`
                }
              }
            }
          },
          scales: {
            x: {
              grid: {
                display: false
              },
              ticks: {
                font: {
                  size: 11,
                  family: 'system-ui, -apple-system, sans-serif'
                },
                color: '#6B7280'
              }
            },
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(156, 163, 175, 0.2)'
              },
              ticks: {
                font: {
                  size: 11,
                  family: 'system-ui, -apple-system, sans-serif'
                },
                color: '#6B7280',
                stepSize: 2
              }
            }
          },
          elements: {
            bar: {
              borderWidth: 1
            }
          }
        }
      })
    }
  } catch (error) {
    console.error('初始化柱状图失败:', error)
  }
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const data = await getStatistics(selectedTimeRange.value)
    statisticsData.value = data
    console.log(' 统计数据加载完成:', data)
  } catch (error) {
    console.error(' 加载统计数据失败:', error)
  }
}

// 加载图表数据
const loadChartData = async () => {
  try {
    const [pieData, barData, deviceStats] = await Promise.all([
      getPieChartData(selectedTimeRange.value),
      getBarChartData(selectedTimeRange.value),
      getDeviceStats()
    ])
    
    pieChartData.value = pieData
    barChartData.value = barData
    deviceStatsData.value = deviceStats
    
    console.log(' 图表数据加载完成:', { pieData, barData, deviceStats })
  } catch (error) {
    console.error(' 加载图表数据失败:', error)
  }
}

// 加载所有数据
const loadAllData = async () => {
  await Promise.all([
    loadStatistics(),
    loadChartData()
  ])
}

// 更新图表
const updateCharts = async () => {
  // 重新加载所有数据（时间范围变化时）
  await loadAllData()
  
  // 确保数据更新后重新初始化图表
  await nextTick()
  
  // 强制重新初始化图表
  setTimeout(() => {
    initPieChart()
    initBarChart()
  }, 50)
}

// 获取时间范围文字
const getTimeRangeText = () => {
  switch (selectedTimeRange.value) {
    case 'today': return '今日'
    case 'week': return '本周'
    case 'month': return '本月'
    default: return '今日'
  }
}

// 获取对比文字
const getComparisonText = () => {
  switch (selectedTimeRange.value) {
    case 'today': return 'vs 昨日'
    case 'week': return 'vs 上周'
    case 'month': return 'vs 上月'
    default: return 'vs 昨日'
  }
}

// 刷新页面
const refreshPage = () => {
  window.location.reload()
}

// 生命周期
onMounted(async () => {
  isMounted.value = true
  
  // 加载所有数据
  await loadAllData()
  
  // 等待DOM完全渲染
  await nextTick()
  
  // 延迟初始化图表，确保DOM已渲染
  setTimeout(() => {
    if (isMounted.value) {
      updateCharts()
    }
  }, 100)

  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    if (isMounted.value) {
      setTimeout(updateCharts, 100)
    }
  })
})

onUnmounted(() => {
  isMounted.value = false
  
  // 销毁图表实例
  if (pieChartInstance.value) {
    try {
      pieChartInstance.value.destroy()
    } catch (error) {
      console.error('销毁饼图失败:', error)
    }
    pieChartInstance.value = null
  }
  
  if (barChartInstance.value) {
    try {
      barChartInstance.value.destroy()
    } catch (error) {
      console.error('销毁柱状图失败:', error)
    }
    barChartInstance.value = null
  }
})
</script>

<style scoped>
/* 图表容器样式 */
canvas {
  max-width: 100%;
  height: auto;
}

/* 悬停效果 */
.hover:shadow-md:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

/* 过渡动画 */
.transition-shadow {
  transition: box-shadow 0.3s ease;
}

.transition-colors {
  transition: color 0.3s ease, background-color 0.3s ease, border-color 0.3s ease;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .grid {
    gap: 1rem;
  }
}
</style>
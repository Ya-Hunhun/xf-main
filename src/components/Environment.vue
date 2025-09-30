<template>
  <div class="bg-white rounded-xl shadow-card p-6 h-full flex flex-col">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-2">
        <h3 class="text-lg font-semibold text-gray-800">环境监测数据</h3>
        <div v-if="loading" class="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full">
        </div>
        <!-- 区域选择 -->
        <div class="relative">
          <select v-model="areasId"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            <option v-for="node in Areas" :key="node.id" :value="node.id">
              {{ '　'.repeat(node.level || 0) }}{{ node.name }}
            </option>
          </select>
        </div>
        <!-- 区域温湿度设备 -->
        <div class="relative" >
          <select v-model="selectedDevice"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            <option v-if="ttehtyDevices" v-for="node in ttehtyDevices" :value="node">
              {{ node }}
            </option>
            <option v-else value="该区域暂无数据">该区域暂无数据</option>
          </select>
        </div>
      </div>
     
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div v-if="historicalData.temperature.length === 0" class=" bg-gray-50 rounded-lg p-4 inset-0 flex flex-col items-center justify-center z-10">
        <i class="fa-solid fa-thermometer-half text-gray-300 text-xl mb-2"></i>
        <span class="text-gray-500 text-sm">该区域暂无湿度设备</span>
      </div>
      <!-- 温度监测 -->
      <div v-else class="bg-gray-50 rounded-lg p-4">
        
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-medium text-gray-600">环境温度</h4>
          <span class="text-warning text-xs flex items-center">实时</span>
        </div>
        <div class="flex items-end justify-between">
          <div>
            <span class="text-2xl font-bold text-gray-800">{{ historicalData.temperature[historicalData.temperature.length-1] }}°C</span>
            <div class="text-gray-400 text-sm">平均: {{ temperatureData.average }}°C</div>
          </div>
          <div class="h-16 w-32">
            <canvas ref="temperatureChart" width="128" height="64"></canvas>
          </div>
        </div>
        <div class="mt-3 flex justify-between text-xs text-gray-500">
          <span>最低: {{ temperatureData.min }}°C</span>
          <span>最高: {{ temperatureData.max }}°C</span>
        </div>
      </div>

      <!-- 湿度监测 -->
      <div v-if="historicalData.humidity.length === 0" class=" h-39 bg-gray-50 rounded-lg p-4 inset-0 flex flex-col items-center justify-center z-10">
        <i class="fa-solid fa-tint text-gray-300 text-xl mb-2"></i>
        <span class="text-gray-500 text-sm">该区域暂无湿度设备</span>
      </div>
      <div v-else class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-medium text-gray-600">环境湿度</h4>
          <span class="text-warning text-xs flex items-center">实时</span>
        </div>
        <div class="flex items-end justify-between">
          <div>
            <span class="text-2xl font-bold text-gray-800">{{ historicalData.humidity[historicalData.humidity.length-1] }}%</span>
            <div class="text-gray-400 text-sm">平均: {{ humidityData.average }}%</div>
          </div>
          <div class="h-16 w-32">
            <canvas ref="humidityChart" width="128" height="64"></canvas>
          </div>
        </div>
        <div class="mt-3 flex justify-between text-xs text-gray-500">
          <span>最低: {{ humidityData.min }}%</span>
          <span>最高: {{ humidityData.max }}%</span>
        </div>
      </div>

      <!-- 电流监测  -->
      <div v-if="historicalData.current.length === 0" class=" bg-gray-50 rounded-lg p-4 inset-0 flex flex-col items-center justify-center z-10">
        <i class="fa-solid fa-bolt text-gray-300 text-xl mb-2"></i>
        <span class="text-gray-500 text-sm">该区域暂无湿度设备</span>
      </div>
      <div v-else class="bg-gray-50 rounded-lg p-4 border-warning/30">
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-medium text-gray-600">电流监测</h4>
          <span class="text-warning text-xs flex items-center">实时</span>
        </div>
        <div class="flex items-end justify-between">
          <div>
            <span class="text-2xl font-bold text-gray-800">{{ historicalData.current[historicalData.current.length-1] }}A</span>
            <div class="text-gray-400 text-sm">平均: {{ currentData.average }}A</div>
          </div>
          <div class="h-16 w-32">
            <canvas ref="currentChart" width="128" height="64"></canvas>
          </div>
        </div>
        <div class="mt-3 flex justify-between text-xs text-gray-500">
          <span>最低: {{ currentData.min }}A</span>
          <span>最高: {{ currentData.max }}A</span>
        </div>
      </div>
    </div>

    <!-- 综合数据图表 -->
    <div class="flex-1 min-h-[200px] mb-5">
       <div class="flex space-x-2">
        <button @click="setTimeRange('week')" :class="[
            'text-sm px-3 py-1 rounded-lg transition-colors',
            timeRange === 'week' ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          ]">
          上周
        </button>
        <button @click="setTimeRange('month')" :class="[
            'text-sm px-3 py-1 rounded-lg transition-colors',
            timeRange === 'month' ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          ]">
          上月
        </button>
      </div>
      <canvas ref="environmentChart"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch, onBeforeUnmount } from 'vue'
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  LineController,
  Title, 
  Tooltip, 
  Legend, 
  Filler 
} from 'chart.js'
import { 
  getWeekData,
  getDevices,
  getDayData,
  getMonthData,
} from '@/api/environment/environment'
import type { temperatureData, humidityData, currentData } from '@/api/environment/type'
import { getCameraTree } from '@/api/cameratree/cameratree'
import { DeviceArea } from '@/api/cameratree/type'
import { useEnvStore } from '@/store/environment'
import { defineEmits } from 'vue'
import { use4916CameraStore } from '@/store/4916camera'


//
type EnvData = {
  temperature: number;
  humidity: number;
  current: number;
};


// 注册Chart.js组件
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  LineController,
  Title, 
  Tooltip, 
  Legend, 
  Filler
)

// 响应式数据
const timeRange = ref('week')
const isMounted = ref(false)
const deviceTreeAreas = ref()
const Areas = ref()
const ttehtyDevices = ref<string[]>([])
const selectedDevice = ref<string>()
const areasId = ref<number>()

//
const EnvData = useEnvStore() 
const envStore = useEnvStore()
const cameraStore = use4916CameraStore()
const emit = defineEmits()


//获取区域列表数据
const loadDeviceTree = async () => {
  try {
    console.log(' 加载设备树数据...');
    const response = await getCameraTree();
    
    if (response) {
      deviceTreeAreas.value = response;
      console.log(' 设备树数据加载成功:', response);
    }else{
      console.log('未获取到数据')
    }
  } catch (error) {
    console.error(' 加载设备树数据失败:', error);
  }
};

//获取区域节点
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

//获取区域温湿度设备
const loadTtehtyDevices = async () => {
  const res = await getDevices({
    pageNum: 1,
    pageSize: 20,
    groupId: areasId.value || NaN
  })

  if (res) {
    const ttehty = res.records.filter((item: { serialNumber: any }) => String(item.serialNumber).includes('ttehty'))
    //默认值
    if (!selectedDevice.value &&ttehty.length > 0) {
      selectedDevice.value = ttehty[0].serialNumber
    }
    return ttehty
  }
}

// 环境数据 - 移除硬编码初始值
const temperatureData = ref<temperatureData>({
  current: 0,
  average: 0,
  min: 0,
  max: 0,
  state: '实时'
})

const humidityData = ref<humidityData>({
  current: 0,
  average: 0,
  min: 0,
  max: 0,
  state: '实时'
})

const currentData = ref<currentData>({
  current: 0,
  average: 0,
  min: 0,
  max: 0,
  state: '实时'
})

// 加载状态
const loading = ref(false)

// 历史数据存储（用于小图表的实时更新）
const historicalData = ref({
  temperature: [] as number[],
  humidity: [] as number[],
  current: [] as number[]
})

// Chart 引用
const temperatureChart = ref<HTMLCanvasElement>()
const humidityChart = ref<HTMLCanvasElement>()
const currentChart = ref<HTMLCanvasElement>()
const environmentChart = ref<HTMLCanvasElement>()

// Chart 实例
let tempChartInstance: ChartJS | null = null
let humidityChartInstance: ChartJS | null = null
let currentChartInstance: ChartJS | null = null
let environmentChartInstance: ChartJS | null = null

// 存储图表数据和标签
const chartData = ref<{
  temperature: number[],
  humidity: number[],
  current: number[],
  labels: string[]
}>({
  temperature: [],
  humidity: [],
  current: [],
  labels: []
})

// 加载基本环境数据（不重新加载底部图表数据）

//获取当天数据
const loadDayData = async (areasId: number) => {
  //当天数据
  const res = await getDayData({ id: areasId })
  //获取温湿度数据
  const ttehty = res.filter((item: { deviceId: any }) => String(item.deviceId) === selectedDevice.value)

  const ttehtyData = ttehty.reduce((result: any[], item: { deviceData: string }) => {
    try {
      // 解析deviceData JSON字符串
      const parsedData = JSON.parse(item.deviceData);
      // 检查是否同时包含temperature和humidity
      if ('temperature' in parsedData && 'humidity' in parsedData) {
        result.push(parsedData); // 只保留解析后的deviceData对象
      }
      // return result.map(item => item.temperature)
    } catch (error) {
      // 忽略JSON解析错误的项1
    }
    return result;
  }, []);

  const temDataArray = ttehtyData.map((item: { temperature: any }) => item.temperature )
  const humDataArray = ttehtyData.map((item: { humidity: any }) => item.humidity )

  //获取电流监测数据
  const airsth = res.filter((item: { deviceId: any }) => String(item.deviceId).includes('airsth'))

  const airsthDataArray = airsth.map((item: { deviceData: string }) => {
    try {
      // 解析deviceData JSON字符串
      const parsedData = JSON.parse(item.deviceData);
      return parsedData.current
      
    } catch (error) {
      console.log('JSON解析错误')
      // 忽略JSON解析错误的项
    }
  })

  historicalData.value.temperature = compressData(temDataArray,10)
  computedData(historicalData.value.temperature , temperatureData)

  historicalData.value.humidity = compressData(humDataArray,10)
  computedData(historicalData.value.humidity , humidityData)
  
  historicalData.value.current = compressData(airsthDataArray,10)
  computedData(historicalData.value.current , currentData)

}

//计算平均数最大值最小值
const computedData = (data:number[],Data:any) => {
  Data.value.average = (data.reduce((sum, val) => sum + val, 0) / data.length).toFixed(1)
  Data.value.max =  Math.max(...data).toFixed(1);
  Data.value.min =  Math.min(...data).toFixed(1);
}

//获取区域周数据
const loadWeekData = async (areasId: number) => {
  chartData.value = {
    temperature: [],
    humidity: [],
    current: [],
    labels: []
  } 
  //周数据 
  const res = await getWeekData({ id: areasId })
  //获取温湿度数据
  const ttehty = res.filter((item: { deviceId: any }) => String(item.deviceId) === selectedDevice.value)

  const ttehtyData = ttehty.reduce((result: any[], item: { deviceData: string }) => {
    try {
      // 解析deviceData JSON字符串
      const parsedData = JSON.parse(item.deviceData);

      // 检查是否同时包含temperature和humidity
      if ('temperature' in parsedData && 'humidity' in parsedData) {
        result.push(parsedData); // 只保留解析后的deviceData对象
      }
      // return result.map(item => item.temperature)
    } catch (error) {
      // 忽略JSON解析错误的项
    }
    return result;
  }, []);

  const temDataArray = ttehtyData.map((item: { temperature: any }) => item.temperature)
  const humDataArray = ttehtyData.map((item: { humidity: any }) => item.humidity)

  //获取电流监测数据
  const airsth = res.filter((item: { deviceId: any }) => String(item.deviceId).includes('airsth'))


  const airsthDataArray = airsth.map((item: { deviceData: string }) => {
    try {
      // 解析deviceData JSON字符串
      const parsedData = JSON.parse(item.deviceData);
      return parsedData.current
    } catch (error) {
      console.log('JSON解析错误')
      // 忽略JSON解析错误的项
    }
  }, [])

  chartData.value.temperature = compressData(temDataArray,7)
  chartData.value.humidity = compressData(humDataArray,7)
  chartData.value.current = compressData(airsthDataArray,7)
  chartData.value.labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    
}

//获取区域月数据
const loadMonthData = async (areasId: number) => {
  chartData.value = {
    temperature: [],
    humidity: [],
    current: [],
    labels: []
  }
  //月数据
  const res = await getMonthData({ id: areasId })
  //获取温湿度数据
  const ttehty = res.filter((item: { deviceId: any }) => String(item.deviceId) === selectedDevice.value)

  const ttehtyData = ttehty.reduce((result: any[], item: { deviceData: string }) => {
    try {
      // 解析deviceData JSON字符串
      const parsedData = JSON.parse(item.deviceData);

      // 检查是否同时包含temperature和humidity
      if ('temperature' in parsedData && 'humidity' in parsedData) {
        result.push(parsedData); // 只保留解析后的deviceData对象
      }
      // return result.map(item => item.temperature)
    } catch (error) {
      // 忽略JSON解析错误的项
    }
    return result;
  }, []);

  const temDataArray = ttehtyData.map((item: { temperature: any }) => item.temperature)
  const humDataArray = ttehtyData.map((item: { humidity: any }) => item.humidity)

  //获取电流监测数据
  const airsth = res.filter((item: { deviceId: any }) => String(item.deviceId).includes('airsth'))

  const airsthDataArray = airsth.map((item: { deviceData: string }) => {
    try {
      // 解析deviceData JSON字符串
      const parsedData = JSON.parse(item.deviceData);
      return parsedData.current
    } catch (error) {
      console.log('JSON解析错误')
      // 忽略JSON解析错误的项
    }
  }, [])

  chartData.value.temperature = compressData(temDataArray,15)
  chartData.value.humidity = compressData(humDataArray,15)
  chartData.value.current = compressData(airsthDataArray,15)
  chartData.value.labels = ['2', '4', '6', '8', '10', '12','14','16','18','20','24','26','28','30']
}

//压缩数据
function compressData(dataArray: any[],targetCount:number) {
  const totalLength = dataArray.length;
  if (totalLength <= targetCount) return [...dataArray]; // 数据不足12个时直接返回原数组

  // 计算基础区域大小和剩余元素
  const baseRegionSize = Math.floor(totalLength / targetCount);
  const remainderElements = totalLength % targetCount;
  const compressed = [];
  let currentIndex = 0;

  // 生成12个区域的平均值
  for (let i = 0; i < targetCount; i++) {
    // 前remainderElements个区域多分配1个元素
    const regionSize = baseRegionSize + (i < remainderElements ? 1 : 0);
    const endIndex = currentIndex + regionSize;

    // 截取当前区域数据并计算平均值
    const regionData = dataArray.slice(currentIndex, endIndex);
    const sum = regionData.reduce((acc, val) => acc + val, 0);
    const average = Math.round(sum / regionData.length); // 四舍五入取整

    compressed.push(average / 10);
    currentIndex = endIndex;
  }

  return compressed.slice().reverse();
}

// 设置时间范围
const setTimeRange = async (range: string) => {
  if (!isMounted.value) return
  
  // console.log('🌡️ 切换时间范围:', timeRange.value, '->', range)
  const previousRange = timeRange.value
  timeRange.value = range
  
  // 如果从今日模式切换到其他模式，清理小图表的历史数据，但保持底部图表数据
  if (previousRange === 'today' && range !== 'today') {
    historicalData.value = {
      temperature: [],
      humidity: [],
      current: []
    }
    // console.log('🌡️ 切换到非今日模式，清理小图表历史数据，保持底部图表数据不变')
  }
  
  // 如果从其他模式切换到今日模式，需要重新初始化小图表历史数据
  if (previousRange !== 'today' && range === 'today') {
    // 重新加载数据时会初始化历史数据
    // console.log('🌡️ 切换到今日模式，将重新初始化小图表历史数据')
  }
  
  // 重新加载基本数据（不重新加载底部图表数据）

  if (areasId.value && timeRange.value === 'week') {
    await loadWeekData(areasId.value)
    updateEnvironmentChart()
  }
  if (areasId.value && timeRange.value === 'month') {
    await loadMonthData(areasId.value)
    updateEnvironmentChart()
  }
  console.log(chartData,'======chartData====')
}

// 生成模拟数据
const generateMockData = (baseValue: number, variance: number, count: number) => {
  return Array.from({ length: count }, () => 
    baseValue + (Math.random() - 0.5) * variance
  )
}

// 创建小型图表
const createMiniChart = (canvas: HTMLCanvasElement, data: number[], color: string) => {
  try {
    // console.log('🌡️ 创建小型图表, canvas:', canvas, 'data:', data, 'color:', color)
    
    // 确保至少有一个数据点
    const displayData = data.length === 0 ? [0] : data
    const displayLabels = Array.from({ length: displayData.length }, (_, i) => i)
    
    // console.log('🌡️ 显示数据:', displayData, '标签:', displayLabels)
    
    const chart = new ChartJS(canvas, {
      type: 'line',
      data: {
        labels: displayLabels,
        datasets: [{
          data: displayData,
          borderColor: color,
          backgroundColor: color + '30',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { 
            display: false,
            grid: { display: false }
          },
          y: { 
            display: false,
            max:Math.max(...data) + 10,
            min:Math.min(...data) - 10,
            grid: { display: false }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        },
        elements: {
          point: { radius: 0 }
        },
        interaction: {
          intersect: false
        }
      }
    })
    
    // console.log('🌡️ 图表创建成功:', chart)
    return chart
  } catch (error) {
    // console.error('❌ 创建小型图表失败:', error)
    return null
  }
}

// 创建综合图表
const createEnvironmentChart = () => {
  if (!environmentChart.value) {
    // console.error('❌ environmentChart.value 不存在')
    return
  }

  try {
    console.log('🌡️ 创建综合图表, 时间范围:', timeRange.value, '历史数据:', historicalData.value)
    
    // 根据模式设置初始数据
    let labels: string[]
    let tempData: number[]
    let humData: number[]
    let curData: number[]

    // 所有模式都使用今日12小时图表数据
    if (chartData.value.temperature.length > 0) {
      labels = [...chartData.value.labels]
      tempData = [...chartData.value.temperature]
      humData = [...chartData.value.humidity]
      curData = [...chartData.value.current]
    } else {
      // 备用数据
      labels = ['等待数据']
      tempData = [temperatureData.value.current || 25]
      humData = [humidityData.value.current || 50]
      curData = [currentData.value.current || 16]
    }
    
    // console.log('🌡️ 综合图表数据:', { labels, tempData, humData, curData })
    
    environmentChartInstance = new ChartJS(environmentChart.value, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: '温度 (°C)',
            data: tempData,
            borderColor: '#00B42A',
            backgroundColor: 'rgba(0, 180, 42, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            yAxisID: 'y'
          },
          {
            label: '湿度 (%)',
            data: humData,
            borderColor: '#165DFF',
            backgroundColor: 'rgba(22, 93, 255, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            yAxisID: 'y1'
          },
          {
            label: '电流 (A)',
            data: curData,
            borderColor: '#FF7D00',
            backgroundColor: 'rgba(255, 125, 0, 0.1)',
            borderWidth: 2,
            tension: 0.3,
            yAxisID: 'y2'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle', // 'rect', 'rectRounded', 'triangle', 'star', etc.
              boxWidth: 100,
              padding: 16,
              color: '#333',
              font: {
                size: 12,
                weight: 500
              }
            },
          },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            min:20,
            max:40,
            title: {
              display: true,
              text: '温度 (°C)'
            },
            ticks: {
              stepSize: 0.5, // 设置刻度间隔为0.5℃
              autoSkip: true, // 可选：强制显示所有刻度（默认true会自动跳过拥挤刻度）
              maxTicksLimit: 20 // 可选：限制最大刻度数量
            },
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            min:20,
            max:40,
            title: {
              display: true,
              text: '湿度 (%)'
            },
            grid: {
              drawOnChartArea: false
            },
          },
          y2: {
            type: 'linear',
            min:20,
            max:40,
            display: false,
            position: 'right'
          }
        }
      }
    })
    
    console.log('🌡️ 综合图表创建成功:', environmentChartInstance)
  } catch (error) {
    console.error('创建综合图表失败:', error)
  }
  
}

// 初始化小图表（不包括底部综合图表）
const initMiniCharts = async () => {
  // if (!isMounted.value) return
  
  console.log('🌡️ 开始初始化小图表')
  // console.log('🌡️ 历史数据状态:', historicalData.value)
  
  await nextTick()
  
  try {
    // 只初始化小型图表，不重新初始化底部图表
    if (temperatureChart.value) {
      let tempData: number[]
      // if (timeRange.value === 'today') {
        // 今日模式：优先使用历史数据，否则使用当前值
      if (historicalData.value.temperature.length > 0) {
        tempData = [...historicalData.value.temperature]
      } else if (temperatureData.value.current > 0) {
        tempData = [temperatureData.value.current]
      } else {
        tempData = [25] // 最后的备用值
      }
      // } else {
      //   tempData = generateMockData(24, 3, 12)
      // }
      // console.log('🌡️ 温度小图表数据:', tempData)
      
      // 销毁旧的图表实例
      if (tempChartInstance) {
        tempChartInstance.destroy()
      }
      
      tempChartInstance = createMiniChart(
        temperatureChart.value,
        tempData,
        '#00B42A'
      )
      // console.log('🌡️ 温度小图表创建:', tempChartInstance ? '成功' : '失败')
    }
    
    if (humidityChart.value) {
      let humData: number[]
      // if (timeRange.value === 'today') {
        // 今日模式：优先使用历史数据，否则使用当前值
        if (historicalData.value.humidity.length > 0) {
          humData = [...historicalData.value.humidity]
        } else if (humidityData.value.current > 0) {
          humData = [humidityData.value.current]
        } else {
          humData = [50] // 最后的备用值
        }
      // } else {
      //   humData = generateMockData(50, 8, 12)
      // }
      // console.log('🌡️ 湿度小图表数据:', humData)
      
      // 销毁旧的图表实例
      if (humidityChartInstance) {
        humidityChartInstance.destroy()
      }
      
      humidityChartInstance = createMiniChart(
        humidityChart.value,
        humData,
        '#165DFF'
      )
      // console.log('🌡️ 湿度小图表创建:', humidityChartInstance ? '成功' : '失败')
    }
    
    if (currentChart.value) {
      let curData: number[]
      // if (timeRange.value === 'today') {
        // 今日模式：优先使用历史数据，否则使用当前值
        if (historicalData.value.current.length > 0) {
          curData = [...historicalData.value.current]
        } else if (currentData.value.current > 0) {
          curData = [currentData.value.current]
        } else {
          curData = [16] // 最后的备用值
        }
      // } else {
      //   curData = generateMockData(16, 4, 12)
      // }
      // console.log('🌡️ 电流小图表数据:', curData)
      
      // 销毁旧的图表实例
      if (currentChartInstance) {
        currentChartInstance.destroy()
      }
      
      currentChartInstance = createMiniChart(
        currentChart.value,
        curData,
        '#FF7D00'
      )
      // console.log('🌡️ 电流小图表创建:', currentChartInstance ? '成功' : '失败')
    }
    
    // console.log('🌡️ 小图表初始化完成')
  } catch (error) {
    // console.error('❌ 初始化小图表失败:', error)
  }
}

// 初始化图表（完整版）
const initCharts = async () => {
  if (!isMounted.value) return
  
  // console.log('🌡️ 开始初始化图表, 时间范围:', timeRange.value)
  // console.log('🌡️ 历史数据状态:', historicalData.value)
  
  await nextTick()
  
  try {
    // 清理现有实例
    destroyCharts()
    
    if (temperatureChart.value) {
      let tempData: number[]
      if (timeRange.value === 'today') {
        // 今日模式：优先使用历史数据，否则使用当前值
        if (historicalData.value.temperature.length > 0) {
          tempData = [...historicalData.value.temperature]
        } else if (temperatureData.value.current > 0) {
          tempData = [temperatureData.value.current]
        } else {
          tempData = [25] // 最后的备用值
        }
      } else {
        tempData = generateMockData(24, 3, 12)
      }
      // console.log('🌡️ 温度图表数据:', tempData)
      tempChartInstance = createMiniChart(
        temperatureChart.value,
        tempData,
        '#00B42A'
      )
      // console.log('🌡️ 温度图表创建:', tempChartInstance ? '成功' : '失败')
    }
    
    if (humidityChart.value) {
      let humData: number[]
      if (timeRange.value === 'today') {
        // 今日模式：优先使用历史数据，否则使用当前值
        if (historicalData.value.humidity.length > 0) {
          humData = [...historicalData.value.humidity]
        } else if (humidityData.value.current > 0) {
          humData = [humidityData.value.current]
        } else {
          humData = [50] // 最后的备用值
        }
      } else {
        humData = generateMockData(50, 8, 12)
      }
      // console.log('🌡️ 湿度图表数据:', humData)
      humidityChartInstance = createMiniChart(
        humidityChart.value,
        humData,
        '#165DFF'
      )
      // console.log('🌡️ 湿度图表创建:', humidityChartInstance ? '成功' : '失败')
    }
    
    if (currentChart.value) {
      let curData: number[]
      if (timeRange.value === 'today') {
        // 今日模式：优先使用历史数据，否则使用当前值
        if (historicalData.value.current.length > 0) {
          curData = [...historicalData.value.current]
        } else if (currentData.value.current > 0) {
          curData = [currentData.value.current]
        } else {
          curData = [16] // 最后的备用值
        }
      } else {
        curData = generateMockData(16, 4, 12)
      }
      // console.log('🌡️ 电流图表数据:', curData)
      currentChartInstance = createMiniChart(
        currentChart.value,
        curData,
        '#FF7D00'
      )
      console.log('🌡️ 电流图表创建:', currentChartInstance ? '成功' : '失败')
    }
    
    if (environmentChart.value) {
      createEnvironmentChart()
      // console.log('🌡️ 综合图表创建:', environmentChartInstance ? '成功' : '失败')
    }
  } catch (error) {
    // console.error('❌ 初始化环境监测图表失败:', error)
  }
}
// 更新小图表的历史数据（实时更新，每5秒）
// const updateHistoricalDataForMiniCharts = (temp: number, hum: number, cur: number) => {
//   // 使用非响应式的方式更新数据，避免无限循环
//   const newTempData = [...historicalData.value.temperature, temp]
//   const newHumData = [...historicalData.value.humidity, hum]
//   const newCurData = [...historicalData.value.current, cur]
  
//   // 保持最大数据点数（小图表显示最近12个实时数据点）
//   if (newTempData.length > maxHistoryPoints) {
//     newTempData.shift()
//   }
//   if (newHumData.length > maxHistoryPoints) {
//     newHumData.shift()
//   }
//   if (newCurData.length > maxHistoryPoints) {
//     newCurData.shift()
//   }
  
//   // 一次性更新所有数据
//   historicalData.value = {
//     temperature: newTempData,
//     humidity: newHumData,
//     current: newCurData
//   }
// }

// 更新底部图表数据（添加新的小时数据点）
// const updateBottomChartData = (temp: number, hum: number, cur: number) => {
//   const newTempData = [...chartData.value.temperature, temp]
//   const newHumData = [...chartData.value.humidity, hum]
//   const newCurData = [...chartData.value.current, cur]
  
//   // 生成新的时间标签
//   const now = new Date()
//   const newTimeLabel = now.toLocaleTimeString('zh-CN', { 
//     hour: '2-digit', 
//     minute: '2-digit' 
//   })
//   const newLabels = [...chartData.value.labels, newTimeLabel]
  
//   // 保持12小时的数据
//   if (newTempData.length > 12) {
//     newTempData.shift()
//     newHumData.shift()
//     newCurData.shift()
//     newLabels.shift()
//   }
  
//   // 更新图表数据
//   chartData.value = {
//     temperature: newTempData,
//     humidity: newHumData,
//     current: newCurData,
//     labels: newLabels
//   }
  
//   // console.log('🌡️ 底部图表数据已更新（每小时更新），新增时间点:', newTimeLabel, '数据点数量:', newTempData.length)
// }

//更新图表（使用不同的数据源）
// const updateChartsWithHistoricalData = () => {
//   if (timeRange.value === 'today') {
//     // console.log('🌡️ 更新图表，小图表历史数据长度:', historicalData.value.temperature.length)
    
//     // 更新小型图表（使用实时历史数据）
//     if (historicalData.value.temperature.length > 0) {
//       updateMiniChart(tempChartInstance, historicalData.value.temperature, '#00B42A')
//       updateMiniChart(humidityChartInstance, historicalData.value.humidity, '#165DFF')
//       updateMiniChart(currentChartInstance, historicalData.value.current, '#FF7D00')
//       // console.log('🌡️ 小图表更新完成')
//     }
//   }
  
//   // 底部综合图表始终使用今日12小时数据（不受时间范围切换影响）
//   updateEnvironmentChart()
  
//   // console.log('🌡️ 图表更新完成，时间范围:', timeRange.value)
// }

// 更新小型图表
// const updateMiniChart = (chartInstance: ChartJS | null, data: number[], _color: string) => {
//   if (chartInstance && data.length > 0) {
//     try {
//       // 使用原生数组，避免Vue响应式系统的干扰
//       const rawData = [...data]
//       const rawLabels = Array.from({ length: rawData.length }, (_, i) => i)
      
//       chartInstance.data.labels = rawLabels
//       chartInstance.data.datasets[0].data = rawData
//       chartInstance.update('none') // 不使用动画，更流畅
//     } catch (error) {
//       console.error('更新小型图表失败:', error)
//     }
//   }
// }

// 更新综合图表
const updateEnvironmentChart = () => {
  if (environmentChartInstance && chartData.value.temperature.length > 0) {
    try {
      // 使用原生数组，避免Vue响应式系统的干扰
      const tempData = [...chartData.value.temperature]
      const humData = [...chartData.value.humidity]
      const curData = [...chartData.value.current]
      const labels = [...chartData.value.labels]
      
      environmentChartInstance.data.labels = labels
      environmentChartInstance.data.datasets[0].data = tempData
      environmentChartInstance.data.datasets[1].data = humData
      environmentChartInstance.data.datasets[2].data = curData

      //动态设置图表数轴
      environmentChartInstance.options.scales!.y!.min = Math.floor(Math.min(...tempData)) - 3;
      environmentChartInstance.options.scales!.y!.max = Math.floor(Math.max(...tempData)) + 3;
      
      environmentChartInstance.options.scales!.y1!.min = Math.floor(Math.min(...humData)) - 3;
      environmentChartInstance.options.scales!.y1!.max = Math.floor(Math.max(...humData)) + 1;
      
      environmentChartInstance.options.scales!.y2!.min = Math.floor(Math.min(...curData)) - 1;
      environmentChartInstance.options.scales!.y2!.max = Math.floor(Math.max(...curData)) + 3;

      environmentChartInstance.update()
    } catch (error) { 
      console.error('更新综合图表失败:', error)
    }
  }
}

// 更新图表（原有的静态更新）
// const updateCharts = () => {
//   if (timeRange.value === 'today') {
//     updateChartsWithHistoricalData()
//   } else {
//     // 可以根据timeRange.value来更新其他时间范围的图表数据
//   }
// }

// 清理所有图表
const destroyCharts = () => {
  try {
    tempChartInstance?.destroy()
    humidityChartInstance?.destroy()
    currentChartInstance?.destroy()
    environmentChartInstance?.destroy()
  } catch (error) {
    console.error('销毁环境监测图表失败:', error)
  }
  
  tempChartInstance = null
  humidityChartInstance = null
  currentChartInstance = null
  environmentChartInstance = null
}



watch([areasId], async () => {
  const res = await loadTtehtyDevices()
  ttehtyDevices.value = res.map((item: { serialNumber: string }) => item.serialNumber)
  if(!(ttehtyDevices.value.length > 0) ){
    selectedDevice.value = '该区域暂无设备'
  }
  emit("send-device", areasId.value,selectedDevice.value); 
}, { deep: true })

//监听用户选择设备更新图表
watch([selectedDevice], async () => {
  loading.value = true
  try{
    if (areasId.value && timeRange.value === 'week') {
      await loadWeekData(areasId.value)
      updateEnvironmentChart()
    }
    if (areasId.value && timeRange.value === 'month') {
      await loadMonthData(areasId.value)
      updateEnvironmentChart()
    }
    if(areasId.value)
    {
      await loadDayData(areasId.value)
      initMiniCharts()
    }
  }catch(error){
    console.log(error)
  }finally{
    loading.value = false
  }
  

  emit("send-device", areasId.value,selectedDevice.value);
}, { deep: true })

//监听最新数据（更新小图表）
let timer: ReturnType<typeof setInterval> | null = null;



onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

onMounted(async () => {
  //获取区域
  await loadDeviceTree()

  await envStore.getArea()
  
  Areas.value = getSelectableParentNodes()
  

  console.log('🌡️ Environment组件开始挂载')
  isMounted.value = true
  
  // 等待DOM完全渲染
  await nextTick()
  //添加默认区域设备
  areasId.value = envStore.getAreaIdByCameraId(cameraStore.cameras[0].id)

  console.log('🌡️ Environment组件WebSocket连接完成，初始化图表')
  // 最后初始化图表
  setTimeout(async () => {
    if (isMounted.value) {
      console.log('🌡️ 开始初始化图表，当前数据状态:', {
        timeRange: timeRange.value,
        temperature: temperatureData.value,
        humidity: humidityData.value,
        current: currentData.value,
        historical: historicalData.value
      })
      await initCharts()
      console.log('🌡️ Environment组件图表初始化完成')
    }
  }, 200)

  timer = setInterval(() => {
    const data = historicalData.value;

    (Object.keys(EnvData.newEnvData) as Array<keyof typeof EnvData.newEnvData>).forEach(key => {
      const newValue = EnvData.newEnvData[key];
      const targetArray = data[key];

      if (targetArray) {
        // 获取最后一个值作为兜底
        const lastValue = targetArray[targetArray.length - 1];

        // 添加新值或旧值
        if (newValue !== undefined) {
          targetArray.push(newValue);
        } else {
          targetArray.push(lastValue);
        }

        // 🔥 压缩逻辑：当长度 >= 20 → 区域取平均值压缩成10
        if (targetArray.length >= 20) {
          const compressed: number[] = [];
          for (let i = 0; i < 20; i += 2) {
            const avg = (targetArray[i] + targetArray[i + 1]) / 2;
            compressed.push(Math.round(avg * 10) / 10);
          }
          data[key] = compressed; // 替换为新数组
        }
        tempChartInstance?.update()
        humidityChartInstance?.update()
        currentChartInstance?.update()
      }
    });
    // console.log("定时更新:", historicalData.value);
  }, 10000); // 每10秒跑一次
})

onUnmounted(() => {
  isMounted.value = false
  
  // 断开WebSocket连接
  // disconnectWebSocket()
  
  // 销毁图表
  destroyCharts()
})
</script>

<style scoped>
.shadow-card {
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
}
</style>
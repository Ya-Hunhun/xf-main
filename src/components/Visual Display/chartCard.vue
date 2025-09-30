<template>
  <div class="rounded-xl p-2 shadow-lg" @mouseenter="stopAutoPlay" @mouseleave="startAutoPlay">
    <!-- 动态标题与状态 -->
    <div class="h-48 p-2 rounded-lg">
      <div class="flex items-center justify-between mb-2">
        <!-- 动态标题：根据当前轮播索引切换 -->
        <span class="text-gray-300 font-medium">
          {{ currentMonitorType.title }} ({{ currentMonitorType.unit }})
        </span>
        <!-- 动态状态：适配不同监控类型的状态文本和颜色 -->
        <span
          :class="currentStatusClass"
          class="text-xs px-2 py-0.5 rounded-full text-white text-center"
        >
          {{ currentStatusText }}
        </span>
      </div>

      <!-- 轮播容器 -->
      <div class="relative overflow-hidden h-[calc(100%-48px)]">
        <div
          class="flex transition-transform duration-500 ease-in-out h-full"
          :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
        >
          <div
            v-for="(item, idx) in monitorConfigs"
            :key="idx"
            class="w-full flex-shrink-0 transition-opacity duration-500"
            :class="currentIndex === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'"
          >
            <canvas v-if="item.data.length > 0"
              :ref="el => chartRefs[idx] = el as any"
              class="w-full h-full"
            ></canvas>

            <div v-else class="w-full h-full flex flex-col items-center justify-center p-6 bg-gray-900/50 dark:bg-gray-800/70 rounded-lg border border-gray-700/50 backdrop-blur-sm">
              <!-- 图标区域 - 使用与图表一致的青色系 -->
              <div class="w-12 h-14 rounded-full bg-cyan-900/30 flex items-center justify-center mb-4 border border-cyan-500/20">
                <i class="fa-solid fa-chart-line text-cyan-400 text-xl"></i>
              </div>
              
              <!-- 文本区域 - 层次化设计 -->
              <h3 class="text-gray-300 font-medium text-base mb-2">暂无监控数据</h3>
              <p class="text-gray-400 text-sm text-center max-w-xs leading-relaxed">
                当前区域未采集到{{ currentMonitorType.title }}数据
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 手动切换按钮 -->
      <div class="flex justify-center space-x-2 mt-2">
        <button
          v-for="(item, idx) in monitorConfigs"
          :key="idx"
          @click="goTo(idx)"
          class="w-3 h-3 rounded-full transition-all duration-300"
          :class="currentIndex === idx ? 'bg-blue-500 scale-125' : 'bg-gray-400 hover:bg-gray-300'"
          :aria-label="`切换到${item.title}图表`"
        ></button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from "vue";
import {
  Chart, LineController, LineElement, PointElement,
  LinearScale, CategoryScale, Tooltip, Legend
} from "chart.js";
// import { useEnvStore } from "@/store/environment";
import { getDayData } from "@/api/environment/environment";



interface Props {
  selectArea: number
}

const props = defineProps<Props>()

const historicalData = ref({
  temperature: [] as number[],
  humidity: [] as number[],
  current: [] as number[]
})

// 获取环境数据（保留原逻辑）
const loadDayData = async (areasId: number) => {
  //当天数据
  const res = await getDayData({ id: areasId })
  //获取温湿度数据
  const ttehty = res.filter((item: { deviceId: any }) => String(item.deviceId).includes('ttehty'))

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
  }, [])

  historicalData.value.temperature = compressData(temDataArray,6)

  historicalData.value.humidity = compressData(humDataArray,6)
  
  historicalData.value.current = compressData(airsthDataArray,6)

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


Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend);

// 统一管理3种监控类型的参数
interface MonitorConfig {
  title: string; // 监控标题（如：湿度监控）
  unit: string;  // 单位（如：%）
  data: number[]; // 图表数据
  color: {       // 图表配色（区分不同监控类型）
    border: string;
    background: string;
    pointBg: string;
    pointBorder: string;
  };
  statusRange: { // 状态判断范围（不同监控类型的正常/异常阈值不同）
    low: number;  // 低于此值为"偏低"
    high: number; // 高于此值为"偏高"
    lowText?: string; // 偏低状态文本（默认"偏低"）
    normalText?: string; // 正常状态文本（默认"正常"）
    highText?: string; // 偏高状态文本（默认"偏高"）
  };
  yAxisRange: {  // Y轴范围（适配不同监控类型的数据范围）
    min: number;
    max: number;
  };
}

// 3种监控类型的具体配置（可根据实际需求调整参数）
const monitorConfigs= computed<MonitorConfig[]>(() =>[
  // 1. 湿度监控
  {
    title: "湿度监控",
    unit: "%",
    data: historicalData.value.humidity, // 湿度数据（示例）
    color: {
      border: "#23fbf7", // 青色系（原温度配色）
      background: "rgba(33, 122, 141, 0.1)",
      pointBg: "#04eef1",
      pointBorder: "#0f3f4a"
    },
    statusRange: {
      low: 40,  // 湿度低于40%为偏低
      high: 70, // 湿度高于70%为偏高
      lowText: "偏低",
      normalText: "正常",
      highText: "偏高"
    },
    yAxisRange: {
      min: 0,  // 湿度范围0-100%
      max: 100
    }
  },
  // 2. 温度监控（原配置优化）
  {
    title: "温度监控",
    unit: "℃",
    data: historicalData.value.temperature, // 原温度数据
    color: {
      border: "#23fbf7", // 青色系（原温度配色）
      background: "rgba(33, 122, 141, 0.1)",
      pointBg: "#04eef1",
      pointBorder: "#0f3f4a"
    },
    statusRange: {
      low: 20,  // 温度低于20℃为偏低
      high: 30, // 温度高于30℃为偏高
      lowText: "偏低",
      normalText: "正常",
      highText: "偏高"
    },
    yAxisRange: {
      min: 0,  // 温度范围0-40℃（原配置）
      max: 40
    }
  },
  // 3. 电流监控（新增配置）
  {
    title: "电流监控",
    unit: "A",
    data: historicalData.value.current, // 电流数据（示例）
     color: {
      border: "#23fbf7", // 青色系（原温度配色）
      background: "rgba(33, 122, 141, 0.1)",
      pointBg: "#04eef1",
      pointBorder: "#0f3f4a"
    },
    statusRange: {
      low: 7,  // 电流低于7A为偏低
      high: 13, // 电流高于13A为偏高
      lowText: "偏低",
      normalText: "正常",
      highText: "过载" // 电流偏高用"过载"更贴合业务
    },
    yAxisRange: {
      min: 5,   // 电流范围0-3A（常规设备电流范围）
      max: 15
    }
  }
]);

// 轮播控制
const currentIndex = ref(0);
let timer: any = null;
const chartRefs: HTMLCanvasElement[] = [];
const charts: Chart[] = [];

// 当前监控类型配置（根据索引动态计算）
const currentMonitorType = computed(() => {
  return monitorConfigs.value[currentIndex.value];
});

// 自动轮播（原逻辑保留，适配动态配置长度）
const startAutoPlay = () => {
  if (timer) return;
  timer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % monitorConfigs.value.length;
  }, 5000);
};

const stopAutoPlay = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const goTo = (idx: number) => {
  if (currentIndex.value === idx) return;
  currentIndex.value = idx;
  stopAutoPlay();
  startAutoPlay();
};

// ========== 图表创建（适配动态配置） ==========
const createLineChart = (el: HTMLCanvasElement, config: MonitorConfig) => {
  return new Chart(el, {
    type: 'line',
    data: {
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], // 时间轴统一
      datasets: [{
        label: config.title,
        data: config.data,
        borderColor: config.color.border, // 动态配色
        backgroundColor: config.color.background,
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointBackgroundColor: config.color.pointBg,
        pointBorderColor: config.color.pointBorder,
        pointBorderWidth: 1,
        pointRadius: 3,
        pointHoverRadius: 5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { 
        y: { 
          min: config.yAxisRange.min, // 动态Y轴范围
          max: config.yAxisRange.max,
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
          ticks: { color: 'rgba(255, 255, 255, 0.7)' }
        },
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
          ticks: { color: 'rgba(255, 255, 255, 0.7)' }
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeOutQuart'
      }
    }
  });
};

// 初始化图表（适配动态配置）
const initCharts = () => {
  charts.forEach(c => c.destroy()); // 销毁旧图表
  monitorConfigs.value.forEach((config, idx) => {
    if (chartRefs[idx]) {
      charts[idx] = createLineChart(chartRefs[idx], config);
    }
  });
};

// ========== 动态状态计算（适配不同监控类型） ==========
const currentStatusClass = ref("bg-green-500/80");
const currentStatusText = ref("正常");



// ========== 生命周期 ==========
onMounted( async () => {
  startAutoPlay();
});

onUnmounted(() => {
  stopAutoPlay();
  charts.forEach(c => c.destroy());
});

// ========== 监听事件 ==========
watch(currentIndex, (newIndex) => {
  const config = monitorConfigs.value[newIndex];
  const lastData = config.data[config.data.length - 1]; // 取最后一个数据点判断状态

  // 根据不同监控类型的阈值更新状态
  if (lastData < config.statusRange.low) {
    currentStatusClass.value = "bg-blue-500/80"; // 偏低：蓝色
    currentStatusText.value = config.statusRange.lowText || "偏低";
  } else if (lastData > config.statusRange.high) {
    currentStatusClass.value = "bg-red-500/80"; // 偏高/过载：红色
    currentStatusText.value = config.statusRange.highText || "偏高";
  } else {
    currentStatusClass.value = "bg-green-500/80"; // 正常：绿色
    currentStatusText.value = config.statusRange.normalText || "正常";
  }
}, { immediate: true }); // 初始加载时立即执行

watch(()=>props.selectArea , async ()=>{
  await loadDayData(props.selectArea)
  initCharts();
})
</script>
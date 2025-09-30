<template>
  <dv-border-box13
    class="mt-4"
    :color="['#80f7fd','#2c6c78']"
    backgroundColor="rgba(7, 31, 35,0.5)"
  >
    <div class="p-6 h-[400px]">
      <h3 class="text-lg font-semibold text-white mb-4 flex items-center justify-between">
        <div class="flex items-center">
          <i class="fa fa-exclamation-triangle mr-2 text-red-400 transition-transform duration-300 hover:scale-110"></i>
          报警信息
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs bg-red-900/30 text-red-300 px-2 py-0.5 rounded-full flex items-center">
            <span class="w-2 h-2 bg-red-400 rounded-full mr-1 animate-pulse"></span>
            {{ Unprocessed }} 条未处理
          </span>
        </div>
      </h3>
      
      <!-- 滚动容器 -->
      <div 
        class="shadow-lg h-[300px] overflow-hidden backdrop-blur-sm transition-all duration-300 hover:shadow-xl relative"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      >
        <!-- 报警列表 - 用于滚动的容器 -->
        <div 
          class="space-y-3 transition-transform duration-500 ease-linear"
          :style="{ transform: `translateY(${scrollPosition}px)` }"
          ref="scrollContainer"
        >
          <div
            v-for="a in visibleAlarms"
            :key="a.id"
            class="border p-3 transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_12px_#04eef166] hover:border-[#04eef1] cursor-pointer group overflow-hidden relative"
            :class="'bg-[#0b0f16] border-[#1f2937]'"
          >
            <!-- 左侧装饰条 -->
            <div class="absolute left-0 top-0 bottom-0 w-1.5 bg-[#04eef1]"></div>

            <!-- 报警内容 -->
            <div class="relative pl-2">
              <!-- 报警原因 -->
              <p class="text-sm text-white font-medium">
                <span class="font-medium text-[#04eef1]">报警原因：</span>{{alarmTypes[Number(a.reason)] }}
              </p>
              
              <!-- 报警地址 -->
              <p class="text-sm text-gray-200 mt-1">
                <span class="font-medium text-[#04eef1]">地址：</span>{{ a.address }}
              </p>
              
              <!-- 报警时间 -->
              <p class="text-xs text-gray-400 mt-1">
                <span class="font-medium text-[#04eef1]">时间：</span>{{ a.alarmTime }}
              </p>
              
              <!-- 相对时间标签 -->
              <div
                class="absolute top-2 right-2 text-xs px-1.5 py-0.5 bg-[#04eef122] border border-[#04eef155] text-[#04eef1]"
              >
                {{ formatRelativeTime(a.alarmTime) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </dv-border-box13>
</template>

<script setup lang="ts">
import { getAlarmList, getAlarmStatistics, getAlarmType } from '@/api/baojing/baojing'
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'

interface Alarm {
  id: string
  deviceId:string
  reason:string  // 报警原因
  status:string
  alarmTime:string // 报警时间
  imei:string
  type: string
  model:string
  groupName:string
  address:string  // 报警地址 
}


// 报警数据
const alarms = ref<Alarm[]>([])

const scrollContainer = ref<HTMLDivElement>()
const scrollPosition = ref(0)
const isScrolling = ref(true)
const itemHeight = ref(100)
const scrollSpeed = 3000
let scrollTimer: NodeJS.Timeout | null = null

// 处理数据循环显示 - 复制数据实现无缝滚动
const visibleAlarms = computed(() => {
  // 如果数据不足，直接返回原数据
  if (alarms.value.length <= 5) return alarms.value
  // 复制数据用于无缝滚动效果
  return [...alarms.value, ...alarms.value.slice(0, 5)]
})

// 获取报警数据
const getAlarms = async () => {
  try {
    const res = await getAlarmList({
      pageNum:1,
      pageSize:10
    })
    alarms.value = res.records || []
    total.value = res.total
    // 数据加载后初始化滚动
    initScroll()
  } catch (error) {
    console.error('获取报警数据失败:', error)
  }
}

//获取报警类型数据
const alarmTypes = ref<string[]>([])
const loadAlarmType = async () =>{
  try {
    const res = await getAlarmType() 
    alarmTypes.value = res.map(item => item.alarmTypeName);
    // 数据加载后初始化滚动
    initScroll()
  } catch (error) {
    console.error('获取报警数据失败:', error)
  }
}

//获取报警统计数据
const total = ref()
const Unprocessed = ref()
const getAlarmCount = async () =>{
  try{
    const res = await getAlarmStatistics()

    if(res){
      total.value = res.totalAlarm
      Unprocessed.value = res.totalUnprocessed
    }
  }catch(error){
    console.log(error)
  }
}


// 格式化相对时间
const formatRelativeTime = (time: string) => {
  const now = new Date()
  const alarmTime = new Date(time)
  const diffMs = now.getTime() - alarmTime.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}小时前`
  return `${Math.floor(diffMins / 1440)}天前`
}

// 初始化滚动
const initScroll = () => {
  // 清除现有计时器
  if (scrollTimer) {
    clearInterval(scrollTimer)
  }
  
  // 如果没有数据或只有少量数据，不滚动
  if (alarms.value.length <= 5) {
    isScrolling.value = false
    return
  }
  
  // 开始滚动
  isScrolling.value = true
  startScroll()
}

// 开始滚动
const startScroll = () => {
  scrollTimer = setInterval(() => {
    if (!isScrolling.value || !scrollContainer.value) return
    
    // 计算下一个滚动位置
    scrollPosition.value -= itemHeight.value
    
    // 当滚动到复制的数据部分时，重置位置实现无缝滚动
    if (Math.abs(scrollPosition.value) >= alarms.value.length * itemHeight.value) {
      scrollPosition.value = 0
    }
  }, scrollSpeed)
}

// 鼠标悬停时暂停滚动
const handleMouseEnter = () => {
  if (scrollTimer && isScrolling.value) {
    clearInterval(scrollTimer)
    scrollTimer = null
  }
}

// 鼠标离开时继续滚动
const handleMouseLeave = () => {
  if (!scrollTimer && isScrolling.value && alarms.value.length > 5) {
    startScroll()
  }
}

// 组件挂载时
onMounted( async () => {
  await getAlarms()
  await loadAlarmType()
  await getAlarmCount()
  // 监听窗口大小变化，重新计算item高度
  const handleResize = () => {
    if (scrollContainer.value && scrollContainer.value.children.length > 0) {
      const firstChild = scrollContainer.value.children[0] as HTMLElement
      itemHeight.value = firstChild.offsetHeight + 12 // 加上间距
    }
  }
  
  // 初始计算
  setTimeout(handleResize, 100)
  window.addEventListener('resize', handleResize)
  
  // 组件卸载时清除事件监听
  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
  })
})

// 组件卸载时清除计时器
onBeforeUnmount(() => {
  if (scrollTimer) {
    clearInterval(scrollTimer)
  }
})
</script>

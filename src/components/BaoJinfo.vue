<template>
  <div class="bg-white rounded-xl shadow-card p-6 h-full flex flex-col">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-lg font-semibold text-gray-800">最新报警信息</h3>
      <router-link to="/baojing" class="text-blue-600 text-sm hover:underline">查看全部</router-link>
    </div>

    <div class="space-y-4 flex-1 overflow-y-auto scrollbar-hide">
      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span class="ml-2 text-gray-500">加载中...</span>
      </div>

      <!-- 空状态 -->
      <div v-else-if="alerts.length === 0" class="text-center py-8 text-gray-500">
        <i class="fa-solid fa-bell-slash text-3xl mb-2"></i>
        <p class="text-sm">暂无报警信息</p>
      </div>
      <!--sleep~ qwq-->
      <!-- 报警列表 -->
      <div class="alert-slide-in" v-for="alert in alerts" :key="alert.id" :class="[
        'p-3 rounded-lg border',
        getAlertClasses(alert.type)
      ]">
        <div class="flex items-start">
          <div :class="[
            'w-8 h-8 rounded-full flex items-center justify-center mr-3',
            'bg-red-100',
            getIconBgClasses(alert.type)
          ]">
            <i :class="[
              getIconClasses(alert.type)
            ]"></i>
          </div>
          <div class="flex-1">
            <h4 class="text-sm font-medium text-gray-800">{{ alert.title }}</h4>
            <p class="text-xs text-gray-600 mt-1">{{ alert.description }}</p>
            <div class="flex items-center mt-2">
              <span class="text-xs text-gray-500">{{ alert.time }}</span>
              <span class="mx-2 text-gray-300">|</span>
              <span :class="[
                'text-xs',
                getStatusClasses(alert.status)
              ]">
                {{ alert.status }}
              </span>
            </div>
          </div>
          <button @click="showAlertMenu(alert.id)" class="ml-auto text-gray-400 hover:text-gray-600 relative">
            <i class="fas fa-ellipsis-v"></i>
            <!-- 下拉菜单 -->
            <div v-if="activeMenuId === alert.id"
              class="absolute right-0 top-6 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
              <button @click="handleAlert(alert.id, 'view')"
                class="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                查看详情
              </button>
              <button @click="handleAlert(alert.id, 'handle')"
                class="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                处理报警
              </button>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getAlarmList, getAlarmType } from '../api/baojing/baojing'
import { useEnvStore } from '@/store/environment'

interface Alert {
  id:string
  type: 'danger' | 'warning' | 'success' | 'info'
  title: string | undefined
  description: string
  time: string
  status: string
}

interface Alarm {
  id:string;
  AlarmType: string;
  DeviceId: string;
  address: string;
  State: string;
  alarmTime:string;
}

interface Props {
  newAlarm: Alarm
  isAlarm: boolean
}

const router = useRouter()
// const alarmStore = useAlarmStore()

const envStore = useEnvStore()


const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'change-isAlarm'): void }>()

// 响应式数据
const activeMenuId = ref<number | string | null>(null)
const loading = ref(false)

// 报警数据
const AlarmType = ref<string[]>([])
const alerts = ref<Alert[]>([])
const statusName = ['未处理','已处理','处理中']
// 从API数据转换为Alert格式
const convertAlarmToAlert = (alarm:Alarm): Alert => {
  // 根据报警类型映射到Alert类型
  let type: Alert['type'] = 'info'

  if (alarm.AlarmType === '门磁开启' || '4' || '5' || '6' || '7' || '8' || '9' || '10' || '11' || '12') {
    type = 'warning'
  } else if (alarm.AlarmType === '未知报警' || alarm.AlarmType === '3') {
    type = 'danger'
  } else if (alarm.AlarmType === '1') {
    type = 'success'
  } else {
    type = 'info'
  }

  return {
    id:genId(),
    type,
    title: alarm.AlarmType ,
    description: `${alarm.address}检测到${alarm.AlarmType}`,
    time: new Date(alarm.alarmTime).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }),
    status: statusName[0]
  }
}

const genId = () =>{
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 加载报警数据
const loadAlarmData = async () => {
  if (loading.value) return

  loading.value = true
  try {
    // 获取最新的5条报警数据
    const response = await getAlarmList({
      pageNum: 1,
      pageSize: 5
    })
    
    // 转换数据格式
    const tem =  response.records.map(item =>{
        return {
          id:genId(),
          AlarmType:AlarmType.value[Number(item.reason) - 1],
          DeviceId: item.deviceId,
          address:item.groupName,
          State: item.status,
          alarmTime:item.alarmTime
        }
    })
    alerts.value = tem.map(convertAlarmToAlert)

  } catch (error) {
    console.error('加载报警数据失败:', error)
    // 如果API失败，保持空数组，避免显示错误信息影响用户体验
  } finally {
    loading.value = false
  }
}

// 获取报警类型
const loadAlarmType = async () => {
  try {
    const response = await getAlarmType()

    AlarmType.value = response.map(item => item.alarmTypeName)
  } catch (error) {
    console.error('加载报警类型失败:', error)
    // 如果API失败，保持空数组，避免显示错误信息影响用户体验
  }
}

// 获取报警样式类
const getAlertClasses = (type: string) => {
  const classes = {
    danger: 'bg-red-50 border-red-200',
    warning: 'bg-orange-50 border-orange-200',
    success: 'bg-green-50 border-green-200',
    info: 'bg-blue-50 border-blue-200'
  }
  return classes[type as keyof typeof classes] || classes.info
}
// 获取图标背景样式类
const getIconBgClasses = (type: string) => {
  const classes = {
    danger: 'bg-red-100',
    warning: 'bg-orange-100',
    success: 'bg-green-100',
    info: 'bg-blue-100'
  }
  return classes[type as keyof typeof classes] || classes.info
}

// 获取图标样式类
const getIconClasses = (type: string) => {
  const classes = {
    danger: 'fas fa-exclamation-circle text-red-600',
    warning: 'fas fa-bell text-orange-600',
    success: 'fas fa-check-circle text-green-600',
    info: 'fas fa-info-circle text-blue-600'
  }
  return classes[type as keyof typeof classes] || classes.info
}

// 获取状态样式类
const getStatusClasses = (status: string) => {
  if (status === '未处理') return 'text-red-600'
  if (status === '处理中') return 'text-orange-600'
  if (status === '已处理') return 'text-green-600'
  return 'text-blue-600'
}

// 显示报警菜单
const showAlertMenu = (alertId: number | string) => {
  activeMenuId.value = activeMenuId.value === alertId ? null : alertId
}

// 处理报警操作
const handleAlert = (alertId: number | string, action: string) => {
  // console.log(`处理报警 ${alertId}，操作: ${action}`)

  // 根据操作类型执行相应逻辑
  switch (action) {
    case 'view':
      // 查看详情 - 跳转到报警页面
      router.push('/baojing')
      break
    case 'handle':
      // 处理报警 - 跳转到报警页面并打开处理模态框
      router.push({
        path: '/baojing',
        query: { action: 'handle', id: alertId }
      })
      break
  }

  activeMenuId.value = null
}

// 点击外部关闭菜单
const handleClickOutside = (event: Event) => {
  if (activeMenuId.value !== null) {
    const target = event.target as HTMLElement
    if (!target.closest('.relative')) {
      activeMenuId.value = null
    }
  }
}

// 使用全局报警状态管理，不需要单独的连接管理

// 处理新报警事件
const handleNewAlarm = async (newAlarm: Alarm) => {
  console.log('🚨 BaoJinfo收到新报警:', newAlarm)
  // console.log('🚨 BaoJinfo当前alerts数量:', alerts.value.length)

  //保存报警摄像头Id
  envStore.areas.map(area => {
    const isSelectcamera = area.devices.includes(newAlarm?.DeviceId)
    if (isSelectcamera) {
      area.isAlam = true
    }
  })
  // 转换为Alert格式
  const newAlert = convertAlarmToAlert(newAlarm)
  console.log('🚨 BaoJinfo转换后的Alert:', newAlert)

  // 将新报警添加到列表顶部
  alerts.value.unshift(newAlert)
  console.log('🚨 BaoJinfo添加后alerts数量:', alerts.value.length)

  // 保持列表最多5条记录
  if (alerts.value.length > 5) {
    alerts.value = alerts.value.slice(0, 5)
    console.log('🚨 BaoJinfo截取后alerts数量:', alerts.value.length)
  }
}

// 处理新报警，直接更新界面显示

// 清理资源
const cleanup = () => {
  // 清理定时器已移除
}

//监听websocket是否发送报警消息
watch(() => props.isAlarm, (newVal, oldVal) => {
  if (newVal === true && oldVal !== true) {
    emit('change-isAlarm') //实现将父组件的isAlarm值改为false
    handleNewAlarm(props.newAlarm)
  }
})

onMounted(async () => {

  document.addEventListener('click', handleClickOutside)
  // 确保alarmStore已初始化
  // if (!alarmStore.wsConnected) {
  //   console.log('🚨 BaoJinfo等待alarmStore初始化')
  //   await alarmStore.init()
  // }

  // 添加新报警监听器
  // alarmStore.addNewAlarmListener(handleNewAlarm)
  // console.log('🎧 BaoJinfo已添加新报警监听器')

  // 加载初始数据
  await loadAlarmType()
  await loadAlarmData()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)

  // 移除新报警监听器
  // alarmStore.removeNewAlarmListener(handleNewAlarm)

  // 清理资源
  cleanup()
})
</script>

<style scoped>
.shadow-card {
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

@keyframes slideInFromRight {
  0% {
    transform: translateX(100%);
    /* 起始位置：完全在右侧看不见 */
    opacity: 0;
  }

  100% {
    transform: translateX(0);
    /* 结束位置：正常位置 */
    opacity: 1;
  }
}

.alert-slide-in {
  animation: slideInFromRight 0.5s ease-out forwards;
  transform-origin: right center;
}
</style>

<template>
  <header class="bg-white shadow-sm fixed w-full z-50 transition-all duration-300"
    :class="{ 'shadow-md': props.scrollY > 10 }">
    <div class="container mx-auto px-4 flex items-center justify-between h-16">
      <!-- Logo区域 -->
      <div class="flex items-center space-x-2">
        <!-- 菜单折叠按钮 -->
        <button @click="toggleSidebar" class="p-2 rounded-lg hover:bg-gray-100 transition-colors mr-2">
          <i class="fa-solid fa-bars text-gray-600 text-lg"></i>
        </button>

        <div class="w-12 h-12 rounded-lg bg-white flex items-center justify-center">
          <img src="/KDI.svg" alt="Logo" class="w-10 h-10 object-contain" />
        </div>
        <div>
          <h1 class="text-lg font-bold text-gray-700">消防隐患监测预警灭火云平台</h1>
          <p class="text-xs text-gray-400">安全的守护者</p>
        </div>
      </div>

      <!-- 搜索栏 -->
      <div class="hidden md:flex items-center flex-1 max-w-xl mx-8">
        <div class="relative w-100">
          <input v-model="searchText" type="text" placeholder="搜索摄像头、设备或报警记录..."
            class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            @focus="handleSearchFocus"
            @input="handleSearchInput">
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>
      </div>

      <!-- 右侧功能区 -->
      <div class="flex items-center space-x-4">
        <!-- 通知图标 -->
        <div class="relative cursor-pointer hover:text-primary transition-colors p-1" @click="router.push('/baojing')">
          <i class="fa-regular fa-bell text-2xl text-gray-600"></i>
          <span v-if="alarmStore.unhandledCount > 0"
            class="absolute -top-1 -right-1 h-4 bg-red-500 rounded-full flex items-center justify-center"
            :class="alarmStore.unhandledCount < 9 ? 'w-4' : 'w-6'">
            <span class="text-white text-xs font-bold">{{ alarmStore.unhandledCount > 9 ? '9+' :
              alarmStore.unhandledCount }}</span>
          </span>
        </div>

        <!-- 用户信息 -->
        <div class="relative" @click.stop>
          <div class="flex items-center space-x-2 cursor-pointer" @click="toggleUserModal">
            <img :src="userInfo.avatar" alt="用户头像"
              class="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm">
            <div class="hidden md:block">
              <p class="text-sm font-medium">{{ userInfo.username }}</p>
              <p class="text-xs text-gray-400">{{ userInfo.role === 'admin' ? '管理员' : '用户' }}</p>
            </div>
            <i class="fa-solid fa-chevron-down text-gray-400 transition-transform"
              :class="{ 'rotate-180': isUserModalVisible }"></i>
          </div>
          <!-- 用户下拉菜单 -->
          <transition name="fade">
            <UserModal v-if="isUserModalVisible" @logout="handleLogout" @navigate="handleNavigation" />
          </transition>
        </div>
      </div>
    </div>

    <!-- 搜索框显示列表 -->

    <div 
      v-if="isShowSearch"
      ref="popupRef"
      class="absolute w-[37.5rem] top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white rounded-lg shadow-lg z-50 overflow-hidden transition-all duration-300 ease-out"
      :class="{ 
        'opacity-0 scale-95 translate-y-2 pointer-events-none': !isShowSearch,
        'opacity-100 scale-100 translate-y-0 pointer-events-auto': isShowSearch 
      }"
      @click.stop
    >
      <div v-if="loading" class="flex justify-center items-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span class="ml-2 text-gray-500">加载中...</span>
      </div>
      <div v-else>
        <!-- 摄像头模块 -->
        <div v-if="cameras.length > 0" class="p-4 border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
          <h4 class="text-sm font-semibold text-gray-700 mb-3 pl-2 border-l-2 border-blue-500">摄像头</h4>
          <div class="max-h-[180px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent hover:scrollbar-thumb-gray-300">
            <ul class="space-y-1">
              <li v-for="(camera, index) in cameras" :key="camera.id" :v-if="index < 3"
                  class="p-3 rounded hover:bg-gray-100 transition-all cursor-pointer duration-200 transform hover:translate-x-1"
                  @click="handelPath(camera)"
                  >
                <div class="flex items-center">
                  <div class="w-8 h-8 flex items-center justify-center text-blue-500">
                    <i class="fa-solid fa-video text-xl"></i>
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium">{{ camera.cameraName }}</div>
                    <div class="text-xs text-gray-500">{{ getArea(camera.cameraGroupId)}}</div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- 设备模块 -->
        <div v-if="devices.length > 0" class="p-4 border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
          <h4 class="text-sm font-semibold text-gray-700 mb-3 pl-2 border-l-2 border-green-500">设备</h4>
          <div class="max-h-[180px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent hover:scrollbar-thumb-gray-300">
            <ul class="space-y-1">
              <li v-for="(device, index) in devices" :key="device.id" :v-if="index < 3"
                  class="p-3 rounded hover:bg-gray-100 transition-all cursor-pointer duration-200 transform hover:translate-x-1"
                  @click="handelPath(device)">
                <div class="flex items-center">
                  <div class="w-8 h-8 flex items-center justify-center text-green-500">
                    <i class="fa-solid fa-plug text-xl"></i>
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium">{{device.serialNumber}}</div>
                    <div class="text-xs text-gray-500">{{ getArea(device.bindGroupId) }}</div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- 报警记录模块 -->
        <div v-if="alarms.length > 0" class="p-4 hover:bg-gray-50/50 transition-colors">
          <h4 class="text-sm font-semibold text-gray-700 mb-3 pl-2 border-l-2 border-red-500">报警记录</h4>
          <div class="max-h-[180px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent hover:scrollbar-thumb-gray-300">
            <ul class="space-y-1">
              <li  v-for="(alarm, index) in alarms" :key="alarm.id" :v-if="index < 3"
                  class="p-3 rounded hover:bg-gray-100 transition-all cursor-pointer duration-200 transform hover:translate-x-1"
                  @click="handelPath(alarm)">
                  <div class="flex items-center">
                    <div class="w-8 h-8 flex items-center justify-center text-red-600">
                      <i class="fa-solid fa-bell text-xl"></i>
                    </div>
                    <div class="ml-3 f">
                      <div class="text-sm font-medium">{{alarm.deviceId }} - {{alarmType[Number(alarm.reason)]}}</div>
                      <div class="text-xs text-gray-500">{{ alarm.alarmTime }}</div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import { useAlarmStore } from '../store/alarm'
import UserModal from '../components/ui/Usermodal.vue'
import { getAlarmList, getAlarmType } from '@/api/baojing/baojing'
import { getCameraList } from '@/api/cameratree/cameratree'
import { getDeviceList } from '@/api/device/device'
import { useEnvStore } from '@/store/environment'

// 定义 props 和 emits
interface Props {
  scrollY: number
  isSidebarCollapsed?: boolean
}

const cameras = ref<any>([])
const devices = ref<any>([])
const alarms = ref<any>([])

const props = withDefaults(defineProps<Props>(), {
  isSidebarCollapsed: false
})

const emit = defineEmits<{
  toggleSidebar: []
}>()

const isUserModalVisible = ref(false)
const router = useRouter()
const userStore = useUserStore()
const alarmStore = useAlarmStore()

//获取报警类型
const alarmType = ref()
const loadAlarmType = async ()=> {
  try{
    const res = await getAlarmType()

    alarmType.value = res.map(t =>t.alarmTypeName)
  }catch(error){
    console.log(error)
  }
}

//获取区域名称
const envStore = useEnvStore()
const getArea = (id:number) =>{ return envStore.areas.find(a => a.Id === id)?.address}

//处理搜索
const handelPath = (item:any)=>{
  if("cameraName" in item){
    router.push('/camera')
    envStore.globalSearch = item.id
    searchText.value = ''
  }else if("gatewayId" in item){
    router.push('/device')
    envStore.globalSearch = item.serialNumber
  }else{
    router.push('/baojing')
    envStore.globalSearch = item.serialNumber
  }
  
  isShowSearch.value = false
}

// 使用 computed 属性确保 userInfo 响应式地来自 store
const userInfo = computed(() => {
  if (userStore.userInfo) {
    return userStore.userInfo
  }
  // 提供一个明确的、带有默认值的后备对象
  return {
    username: '未登录',
    role: '访客',
    avatar: '/default-avatar.png' // 指向一个默认头像
  }
})

const toggleUserModal = () => {
  isUserModalVisible.value = !isUserModalVisible.value
}

const closeUserModal = () => {
  isUserModalVisible.value = false
}

const handleLogout = () => {
  userStore.logout() // 使用 store 的 logout action
  closeUserModal()
  // 登出后通常需要跳转到登录页
  router.push('/login')
}

const handleNavigation = (target: string) => {
  if (target === 'profile') {
    router.push('/profile')
  }
  closeUserModal()
}

// 切换侧边栏状态
const toggleSidebar = () => {
  console.log('Header: 点击菜单按钮');
  emit('toggleSidebar')
}
//全局搜索
const popupRef = ref()
const searchText = ref()
const isShowSearch = ref(true)
const loading = ref(false)


//获取搜索数据
const handleSearchInput = async () => { 
  if(searchText.value !== ''){
    loading.value = true
    try{
      const [alarm , camera ,device] =  await Promise.all([
        getAlarmList({pageNum: 1,pageSize: 5, deviceId:searchText.value}),
        getCameraList({pageNum: 1,pageSize: 5, name:searchText.value}),
        getDeviceList({pageNum: 1,pageSize: 5, serialNumber:searchText.value})
      ])
      alarms.value = alarm.records
      cameras.value = camera.records
      devices.value = device.records

      // console.log(alarm,'==========alarm=========')
      // console.log(cameras ,'==========camera=========')
      // console.log(device,'==========device=========')

    }catch(error){
      console.log(error)
    }finally{
      loading.value = false
    }
    
  }
}

// 处理外部点击
const handleClickOutside = (event: MouseEvent) => {
  // 如果点击的不是 popup，也不是输入框，则关闭
  if (
    popupRef.value &&
    !popupRef.value.contains(event.target as Node) &&
    event.target !== document.querySelector('input')
  ) {
    isShowSearch.value = false
  }
}

// 处理搜索框聚焦
const handleSearchFocus = () => {
  isShowSearch.value = true;
};


onMounted(async () => {
  //获取报警类型
  await loadAlarmType()
  document.addEventListener('click', closeUserModal)
  document.addEventListener('click', handleClickOutside)

  // 如果 store 中没有用户信息但有 token，尝试获取一次
  if (userStore.isLoggedIn && !userStore.userInfo) {
    userStore.fetchUserInfo()
  }

  // 初始化报警状态管理
  await alarmStore.init()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeUserModal)
  document.addEventListener('click', handleClickOutside)
})


</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>

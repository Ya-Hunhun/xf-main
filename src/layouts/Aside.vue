<template>
  <aside class="bg-white shadow-sm fixed h-full -mt-16 pt-16 z-40 transition-all duration-300 overflow-hidden"
    :class="props.isSidebarCollapsed ? 'w-16' : 'w-64'">
    <nav class="h-full flex flex-col">
      <ul class="px-2 py-4 space-y-1">
        <!-- 动态渲染菜单项 -->
        <li v-for="route in accessibleRoutes" :key="route.id">
          <router-link :to="route.path"
            :class="isActive(route.path) ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'"
            class="flex items-center px-3 py-3 rounded-lg group transition-all relative">
            <div class="flex items-center">
              <i :class="`${route.meta.icon} text-[20px] mr-3 w-6 text-center`"></i>
              <!-- 报警管理特殊处理：收缩状态下的徽章 -->
              <span v-if="route.name === 'baojing' && props.isSidebarCollapsed && alarmStore.unhandledCount > 0"
                class="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg">
                {{ alarmStore.unhandledCount > 99 ? '99+' : alarmStore.unhandledCount }}
              </span>
            </div>
            <div class="sidebar-text whitespace-nowrap flex items-center justify-between w-full"
              :class="{ 'sidebar-text-hidden': props.isSidebarCollapsed }">
              <span>{{ route.meta.title }}</span>
              <!-- 报警管理特殊处理：展开状态下的徽章 -->
              <span v-if="route.name === 'baojing' && alarmStore.unhandledCount > 0"
                class="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium min-w-[20px] text-center shadow-sm">
                {{ alarmStore.unhandledCount > 99 ? '99+' : alarmStore.unhandledCount }}
              </span>
            </div>
          </router-link>
        </li>
      </ul>

      <div class="mt-auto px-2 py-4">
        <ul class="space-y-1">
          <li>
            <router-link to="/login" @click="logout"
              :class="isActive('/logout') ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100'"
              class="flex items-center px-3 py-3 rounded-lg group transition-all">
              <i class="fa fa-sign-out text-[20px] mr-3 w-6 text-center"></i>
              <span class="sidebar-text whitespace-nowrap"
                :class="{ 'sidebar-text-hidden': props.isSidebarCollapsed }">退出登录</span>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import router from '../router/router'
import { useUserStore } from '../store/user'
import { useAlarmStore } from '../store/alarm'
import { useRouterStore } from '@/store/router'

const userStore = useUserStore()
const routeStore = useRouterStore()
const alarmStore = useAlarmStore()

// 定义 props
interface Props {
  isSidebarCollapsed: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isSidebarCollapsed: false
})

const route = useRoute()

// 获取用户可访问的路由（排除个人中心，因为它在底部单独处理）
const accessibleRoutes = computed(() => {
  return routeStore.route.filter(route => route.name !== 'profile')
})

const isActive = (path: string) => {
  const isMatch = route.path.startsWith(path)
  // console.log(`检查路径 ${path}，当前路径 ${route.path}，匹配结果: ${isMatch}`)
  return isMatch
}

const logout = () => {
  userStore.logout()
  // router.push('/login')
}

onMounted(async () => {
  // 初始化报警状态管理
  await alarmStore.init()
  

})

onUnmounted(() => {
  // 组件销毁时清理资源
  alarmStore.cleanup()
})
</script>

<style scoped>
.sidebar-text {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.sidebar-text-hidden {
  opacity: 0;
  transform: translateX(-10px);
}

/* 确保在收缩状态下文本完全隐藏 */
aside.w-16 .sidebar-text {
  display: none;
}

/* 悬停效果 */
.group:hover .sidebar-text-hidden {
  opacity: 1;
  transform: translateX(0);
}
</style>

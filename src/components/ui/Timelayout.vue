<template>
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-gray-800">科盾可视化监控大屏</h2>
          <p class="text-gray-500 mt-1">实时监控所有设备状态和环境数据</p>
        </div>
        <div class="mt-4 md:mt-0 flex items-center space-x-3">
          <div class="bg-white rounded-lg shadow-sm flex items-center px-4 py-2">
            <i class="fa fa-calendar-o text-gray-400 mr-2"></i>
            <span class="text-sm font-medium" id="current-date">{{ currentDate }}</span>
          </div>
          <div class="bg-white rounded-lg shadow-sm flex items-center px-4 py-2">
            <i class="fa fa-clock-o text-gray-400 mr-2"></i>
            <span class="text-sm font-medium" id="current-time">{{ currentTime }}</span>
          </div>
          <button class="bg-primary hover:bg-primary/90 text-white rounded-lg px-4 py-2 shadow-sm transition-all flex items-center" @click="refreshData">
            <i class="fa fa-refresh mr-2"></i>
            <span>刷新数据</span>
          </button>
        </div>
      </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const currentDate = ref('')
const currentTime = ref('')
let timerId: number | null = null

function getChineseDate(date: Date): string {
    const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    return days[date.getDay()]
}

function updateTime() {
    const date = new Date()
    currentDate.value = date.toLocaleDateString() + ' ' + getChineseDate(date)
    currentTime.value = date.toLocaleTimeString()
}

onMounted(() => {
    updateTime() // 立即执行一次
    timerId = window.setInterval(updateTime, 1000)
})

onUnmounted(() => {
    if (timerId) {
        clearInterval(timerId)
    }
})

const refreshData = () => {
    window.location.reload()
}
</script>

<style lang="scss" scoped>
/* 在这里可以写 SCSS 样式 */
.bg-primary {
  background-color: #3b82f6; /* 示例颜色 */
}
</style>
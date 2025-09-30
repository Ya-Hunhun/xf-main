<template>
<transition-group
  name="notification"
  tag="div"
  class="fixed top-6 right-6 z-50 space-y-4"
>
  <div
    v-for="alarm in notifications"
    :key="alarm.id"
    class="bg-white shadow-lg rounded-xl border border-gray-200 w-96 overflow-hidden"
  >
    <!-- 标题区 -->
    <div
      class="bg-red-50 px-5 py-3 flex justify-between items-center border-b border-red-100"
    >
      <h3 class="font-semibold text-gray-800 flex items-center text-base">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 text-red-500 mr-2"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
            clip-rule="evenodd"
          />
        </svg>
        最新报警通知
      </h3>
      <button
        class="ml-3 text-gray-400 hover:text-gray-600 transition-colors"
        @click="remove(alarm.id)"
      >
        ✕
      </button>
    </div>

    <!-- 内容区 -->
    <div class="p-5 space-y-4">
      <div class="flex items-center">
        <div
          class="w-10 h-10 rounded-full flex items-center justify-center mr-3 text-lg"
          :class="getTypeIconBg(alarm.AlarmType)"
        >
          <i :class="getTypeIcon(alarm.AlarmType)"></i>
        </div>
        <p class="font-bold text-lg text-gray-800">门禁报警</p>
      </div>

      <div class="flex items-center text-gray-700 text-sm">
        <span
          class="bg-gray-100 px-2 py-0.5 rounded text-xs font-medium mr-3"
          >{{alarm.DeviceId}}</span
        >
        <span>{{ alarm.address }}</span>
      </div>

      <div class="flex items-center text-gray-500 text-sm">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4 mr-1"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
            clip-rule="evenodd"
          />
        </svg>
        <span>{{ alarm.alarmTime }}</span>
      </div>
    </div>
  </div>
</transition-group>

</template>

<script setup lang="ts">
import { useEnvStore } from "@/store/environment"
import { ref, watch } from "vue"


const EnvStore = useEnvStore()


const notifications = ref < any[] > ([])

let seed = 0

// 添加通知
function add(alarm: any) {
    const id = seed++
    notifications.value.push({...alarm,id})
    setTimeout(() => remove(id), 3000)
}

// 移除通知
function remove(id: number) {
    notifications.value = notifications.value.filter((n) => n.id !== id)
}


const getTypeIcon = (reason: string) => {
    const iconMap: { [key: string]: string } = {
        '0': 'fa-solid fa-wifi-slash text-[#FFFFFF]',
        '1': 'fa-solid fa-fire text-[#D35400]',
        '2': 'fa-solid fa-droplet text-[#FFFFFF]',
        '3': 'fa-solid fa-droplet text-[#FFFFFF]',
        '4': 'fa-solid fa-toggle-off text-[#FFFFFF]',
        '5': 'fa-solid fa-bolt text-[#F1C40F]',
        '6': 'fa-solid fa-bolt-lightning text-[#8E44AD]',
        '7': 'fa-solid fa-tachometer-alt text-[#F5DEB3]',
        '8': 'fa-solid fa-temperature-high text-[#C0392B]',
        '9': 'fa-solid fa-fire-alt text-[#F1C40F]',
        '10': 'fa-solid fa-plug text-[#008080]',
        '11': 'fa-solid fa-door-open text-[#FFFFFF]',
        '12': 'fa-solid fa-video text-[#3498DB]',
    };
    return iconMap[reason] || 'fa-solid fa-bell text-gray-600';
};

const getTypeIconBg = (reason: string) => {
    const bgMap: { [key: string]: string } = {
        '0': 'bg-[#7F8C8D]',
        '1': 'bg-[#FF5733]',
        '2': 'bg-[#FF9F43]',
        '3': 'bg-[#3498DB]',
        '4': 'bg-[#2980B9]',
        '5': 'bg-[#8E44AD]',
        '6': 'bg-[#9B59B6]',
        '7': 'bg-[#8B4513]',
        '8': 'bg-[#E67E22]',
        '9': 'bg-[#FF3300]',
        '10': 'bg-[#00FFFF]',
        '11': 'bg-[#2ECC71]',
        '12': 'bg-[#34495E]',
    };
    return bgMap[reason] || 'bg-gray-600/10';
};


watch([EnvStore.newAlarm],(newVal:any)=>{
   add(newVal)
})
</script>

<style scoped>
.notification-enter-from {
  opacity: 0;
  transform: translateX(120%);
}
.notification-enter-to {
  opacity: 1;
  transform: translateX(0);
}
.notification-leave-from {
  opacity: 1;
  transform: translateX(0);
}
.notification-leave-to {
  opacity: 0;
  transform: translateX(120%);
}
.notification-enter-active,
.notification-leave-active {
  transition: all 0.35s ease;
}

</style>

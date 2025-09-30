<template>
  <div class="relative rounded-lg overflow-hidden group transition-all duration-300 aspect-video bg-gray-900">
    <!-- 视频播放器 -->
     <!-- :class="{ 'hidden': camera.status === 'offline' }" -->
    <video 
      :id="`video-${camera.id}`"
      class="w-full h-full object-cover"
      muted 
      controls
    ></video>
    <!-- 离线遮罩-->
    <div v-if="camera.status === 'offline'" 
         class="absolute inset-0 bg-black bg-opacity-90 flex items-center justify-center z-10">
      <div class="text-center text-white">
        <i class="fa-solid fa-wifi-slash mb-2 text-gray-400" :class="viewMode === 16 ? 'text-xs' : viewMode === 9 ? 'text-lg' : 'text-xl'"></i>
        <p :class="sizeClasses.infoSize + ' text-gray-300'">设备离线</p>
        <button @click="playVideo" 
                :class="`mt-2 px-2 py-1 bg-green-600 hover:bg-green-700 text-white rounded transition-colors ${sizeClasses.infoSize}`">
          <i class="fa-solid fa-play mr-1"></i>
          播放
        </button>
      </div>
    </div>

    <!-- 状态指示器和关闭按钮 -->
    <div :class="`absolute top-2 right-2 z-20 flex items-center ${viewMode === 16 ? 'space-x-1' : 'space-x-2'}`">
      <!-- 关闭按钮 - 所有状态下都显示 -->


      <!-- 状态指示器 -->
      <div @click.stop="doAlarm" :class="`flex items-center px-1.5 py-0.5 rounded-full font-medium cursor-pointer ${sizeClasses.statusSize} ${getStatusClass(camera.status)}`">
        <span v-if="camera.status === 'online'" :class="`${viewMode === 16 ? 'w-0.5 h-0.5' : 'w-2 h-2'} rounded-full bg-white animate-pulse mr-1`"></span>
        <i v-else class="fa-solid fa-triangle-exclamation mr-1"></i>
        {{ getStatusText(camera.status) }}
      </div>
      
      <!-- true = camera.status === 'online' -->
      <button @click="closeVideo"
              :class="`${sizeClasses.buttonSize} bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-all shadow-sm hover:scale-110`"
              :title="true ? '关闭视频' : '移除摄像头'">
        <i :class="`fa-solid fa-times ${sizeClasses.iconButtonSize}`"></i>
      </button>
    </div>

    <!-- 中部环境参数 -->
    <div v-if="camera.status !== 'offline'" :class="`absolute left-2 ${sizeClasses.bottomSpacing} transform bg-transparent rounded-lg ${sizeClasses.paramPadding} z-20`">
      <div :class="`grid grid-cols-1 ${viewMode === 16 ? 'gap-y-0.5' : viewMode === 9 ? 'gap-y-1' : 'gap-y-1.5'}`">
        <div :class="`flex items-center text-white text-shadow ${sizeClasses.paramSizeSmall}`">
          <i :class="`fa-solid fa-thermometer-half text-blue-400 ${sizeClasses.iconSizeSmall} mr-1`"></i>
          <span :style="{color: color.temperature}">{{ camera.temperature }}</span>
        </div>
        <div :class="`flex items-center text-white text-shadow ${sizeClasses.paramSizeSmall}`">
          <i :class="`fa-solid fa-droplet text-blue-400 ${sizeClasses.iconSizeSmall} mr-1`"></i>
          <span :style="{  color: color.humidity}">{{ camera.humidity }}</span>
        </div>
        <div :class="`flex items-center text-white text-shadow ${sizeClasses.paramSizeSmall}`">
          <i :class="`fa-solid fa-bolt text-yellow-400 ${sizeClasses.iconSizeSmall} mr-1`"></i>
          <span :style="{color: color.current}">{{ camera.current }}</span>
        </div>
        <!-- <div :class="`flex items-center text-white text-shadow ${sizeClasses.paramSizeSmall}`">
          <i :class="`fa-solid fa-signal text-green-400 ${sizeClasses.iconSizeSmall} mr-1`"></i>
          <span>{{ camera.status === 'online' ? `${camera.current}A` : '--A' }}</span>
        </div> -->
      </div>
    </div>

    <!-- 底部信息栏 -->
    <div :class="`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent ${sizeClasses.padding} z-10 pointer-events-none`">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <h4  :class="`text-white font-medium ${sizeClasses.titleSize}`">{{ camera.name }}</h4>
          <p  :class="`text-white/70 ${sizeClasses.infoSize}`">{{ camera.time }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import router from '@/router/router';
import { computed, ref ,watch} from 'vue';

interface Camera {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: 'online' | 'offline' | 'alarm';
  temperature?: string;
  humidity?: string;
  time: string;
  voltage?: string;
  current?: string;
  alert: boolean;
  alertMessage?: string;
}

const props = defineProps<{
  camera: Camera;
  viewMode: number;
  textColor: string;
  selectAttrbute:string;
}>();

const color = ref({
  temperature:'#ffffff',
  humidity:'#ffffff',
  current:'#ffffff'
})

const changeColor = () =>{
  color.value.temperature =  props.selectAttrbute === '温度' ? color.value.temperature = props.textColor : color.value.temperature
  color.value.humidity =  props.selectAttrbute === '湿度' ? color.value.humidity = props.textColor : color.value.humidity
  color.value.current =  props.selectAttrbute === '电流' ? color.value.current = props.textColor : color.value.current
}

// 根据视图模式计算样式类
const sizeClasses = computed(() => {
  switch (props.viewMode) {
    case 4:
      return {
        // 4路 - 正常大小
        titleSize: 'text-sm',
        infoSize: 'text-xs',
        paramSize: 'text-sm',
        paramSizeSmall: 'text-xs',
        iconSize: 'mr-1.5',
        iconSizeSmall: 'mr-1',
        buttonSize: 'w-6 h-6',
        iconButtonSize: 'text-xs',
        padding: 'p-3',
        statusSize: 'text-xs',
        paramPadding: 'p-3',
        bottomSpacing: 'bottom-16'
      };
    case 9:
      return {
        // 9路 - 中等大小
        titleSize: 'text-xs',
        infoSize: 'text-[10px]',
        paramSize: 'text-xs',
        paramSizeSmall: 'text-[10px]',
        iconSize: 'mr-1',
        iconSizeSmall: 'mr-0.5',
        buttonSize: 'w-5 h-5',
        iconButtonSize: 'text-[10px]',
        padding: 'p-2',
        statusSize: 'text-[10px]',
        paramPadding: 'p-2',
        bottomSpacing: 'bottom-12'
      };
    case 16:
      return {
        // 16路 - 超小大小
        titleSize: 'text-[8px]',
        infoSize: 'text-[7px]',
        paramSize: 'text-[8px]',
        paramSizeSmall: 'text-[7px]',
        iconSize: 'mr-0.5',
        iconSizeSmall: 'mr-0.5',
        buttonSize: 'w-3 h-3',
        iconButtonSize: 'text-[7px]',
        padding: 'p-1',
        statusSize: 'text-[7px]',
        paramPadding: 'p-1.5',
        bottomSpacing: 'bottom-8'
      };
    default:
      return {
        titleSize: 'text-sm',
        infoSize: 'text-xs',
        paramSize: 'text-sm',
        paramSizeSmall: 'text-xs',
        iconSize: 'mr-1.5',
        iconSizeSmall: 'mr-1',
        buttonSize: 'w-6 h-6',
        iconButtonSize: 'text-xs',
        padding: 'p-3',
        statusSize: 'text-xs',
        paramPadding: 'p-3',
        bottomSpacing: 'bottom-16'
      };
  }
});

const emit = defineEmits<{
  play: [sn: string, isManual: boolean];
  remove: [id: number];
}>();

const playVideo = () => {
  emit('play', props.camera.sn, true); // 标记为手动播放
};

const closeVideo = () => {
  // 无论在线还是离线状态，都移除摄像头
  // 在线状态：先关闭视频流，然后移除
  // 离线状态：直接移除
  emit('remove', props.camera.id);
};

const doAlarm = () => {
  if(props.camera.status === 'alarm'){
    router.push('/baojing');
  }
  console.log(props.camera,'=================================================')
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'online':
      return 'bg-green-500/80 text-white';
    case 'alarm':
      return 'bg-red-500/80 text-white';
    case 'offline':
      return 'bg-gray-500/80 text-white';
    default:
      return 'bg-gray-500/80 text-white';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'online':
      return '在线';
    case 'alarm':
      return props.camera.alertMessage;
    case 'offline':
      return '离线';
    default:
      return '未知';
  }
};
watch(() => [props.textColor],()=>{
  changeColor()
  console.log(props.camera)
})
</script>

<style scoped>
/* 视频监控卡片样式 */
.text-shadow {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
}
</style>

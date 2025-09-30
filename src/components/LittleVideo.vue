<template>
  <div :class="containerClasses">
    <div class="aspect-video camera-placeholder relative cursor-pointer" :class="videoAreaClasses" @click="handleCameraClick">
      <!-- 在线摄像头显示视频流 -->
      <div v-if="camera.status === 'online' || camera.status === 'alarm'" class="relative w-full h-full">
        <video
          ref="videoRef"
          class="w-full h-full object-cover"
          :id="`video-${camera.id}`"
          muted
        ></video>
        
        <!-- 视频加载中显示 -->
        <div v-if="isVideoLoading" class="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div class="text-white text-center">
            <i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i>
            <p class="text-sm">正在加载视频流...</p>
          </div>
        </div>
      </div>
      
      <!-- 离线摄像头显示占位符 -->
      <div v-else-if="camera.status === 'offline'" class="text-center flex flex-col items-center justify-center h-full">
        <i class="fa-solid fa-video text-gray-400 text-4xl mb-2"></i>
        <p class="text-gray-500 text-sm">摄像头离线</p>
      </div>
      
      <!-- 暂未添加摄像头的占位符 -->
      <div v-else-if="camera.status === 'empty'" class="text-center flex flex-col items-center justify-center h-full bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <i class="fa-solid fa-plus text-gray-400 text-3xl mb-2"></i>
        <p class="text-gray-500 text-sm">暂未添加摄像头</p>
        <button @click.stop="goToJiankong" class="mt-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg transition-colors">
          <i class="fa-solid fa-plus mr-1"></i>
          添加摄像头
        </button>
      </div>
      
      <!-- 渐变遮罩层和底部信息 (非empty状态显示) -->
      <div v-if="camera.status !== 'empty'" class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
        <div class="p-3 w-full">
          <div class="flex items-center justify-between">
            <div>
              <h4 class="text-white font-medium text-sm">{{ camera.title}}</h4>
              <p class="text-white/70 text-xs">{{  }} • {{ statusText }}</p>
            </div>
            <div class="flex space-x-2">
              <!-- <button @click.stop class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all">
                <i class="fa-solid fa-expand"></i>
              </button> -->
              <!-- <button @click.stop class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all">
                <i class="fa-solid fa-ellipsis-vertical"></i>
              </button> -->
            </div>
          </div>
        </div>
      </div>
      
      <!-- 状态标签 (非empty状态显示) -->
      <div v-if="camera.status !== 'empty'" class="absolute top-2 right-2" :class="statusLabelClasses">
        <span v-if="camera.status === 'online'" class="w-2 h-2 rounded-full bg-white animate-pulse mr-1"></span>
        <span v-else-if="camera.status === 'alarm'" class="w-2 h-2 rounded-full bg-white animate-pulse mr-1"></span>
        <i v-else class="fa-solid fa-triangle-exclamation mr-1"></i>
        {{ statusLabel }}
      </div>
    </div>
    
    <!-- 底部控制区 -->
    <div class="p-3 bg-white">
      <!-- 非empty状态显示时间信息 -->
      <div v-if="camera.status !== 'empty'" class="flex items-center justify-between">
        <div class="text-xs text-gray-500">{{ timeDisplay }}</div>
      </div>
      
      <!-- empty状态显示添加提示 -->
      <div v-else class="text-center">
        <div class="text-xs text-gray-500 mb-2">点击上方按钮添加摄像头</div>
      </div>
      
      <!-- 报警详情按钮 (仅报警状态显示) -->
      <div v-if="camera.status === 'alarm'" class="mt-2 pt-2 border-t border-gray-100">
        <button @click.stop @click="handleAlarm" class="w-full bg-red-600 hover:bg-red-700 text-white text-sm py-1.5 rounded-lg transition-colors flex items-center justify-center">
          <i class="fa-solid fa-circle-exclamation mr-1"></i> 查看报警详情
        </button>
      </div>
      
      <!-- 尝试连接按钮 (仅离线状态显示) -->
      <div v-if="camera.status === 'offline'" class="mt-2 pt-2 border-t border-gray-100">
        <button @click.stop="handleReconnect" :disabled="isReconnecting" class="w-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-sm py-1.5 rounded-lg transition-colors flex items-center justify-center">
          <i :class="['mr-1', isReconnecting ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-arrow-rotate-right']"></i> 
          {{ isReconnecting ? '连接中...' : '尝试连接' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// import { inviteBySn } from '@/api/video/video';
import { use4916CameraStore } from '@/store/4916camera';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';


interface Camera {
  id: number;
  title: string;
  sn: string;
  status: string;
  area: string;
  imageUrl?: string;
  videoUrl?: string;
  currentTime?: string;
  alarmMessage?: string;
  offlineTime?: string;
}

interface Props {
  camera:Camera
}

const props = defineProps<Props>();

const router = useRouter();

const cameraStore = use4916CameraStore()

// 视频相关状态
const videoRef = ref<HTMLVideoElement>();
const isVideoLoading = ref(false);
const isReconnecting = ref(false);

// 定义emit事件
const emit = defineEmits<{
  reconnect: [title: string];
  videoError: [error: Event];
  videoLoaded: [];
  connectionFailed: [ip: string];
  cameraClick: [cameraInfo: { title: string;}];
  playVideo:[title:string];
}>();

const goToJiankong = () => {
  router.push('/jiankong');
};

// 点击摄像头跳转到视频监控页面
const handleCameraClick = () => {
  // 只有非empty状态的摄像头才能点击跳转
  if (props.camera.status !== 'empty') {
    // 发出点击事件，让父组件处理跳转
    emit('cameraClick', {
      title: props.camera.title,
    });
    // 同时直接跳转
    router.push('/jiankong');
  }
};

//处理报警信息 
const handleAlarm = ()=>{
  router.push('/baojing')
  cameraStore.cameras.map(camera => {
    if(camera.id === Number(props.camera.id)){
      camera.status = 'online'
    }
  })
}

// 重连处理
const handleReconnect = async () => {
  if (isReconnecting.value) return;
  
  isReconnecting.value = true;
  try {
    // 发送重连事件给父组件
    emit('reconnect', props.camera.sn);
    
    // 如果有视频元素，尝试重新加载
    if (videoRef.value) {
      videoRef.value.load();
    }
  } catch (error) {
    console.error('重连失败:', error);
  } finally {
    isReconnecting.value = false;
  }
};

const containerClasses = computed(() => [
  'rounded-lg overflow-hidden shadow-sm group relative',
  {
    'border-2 border-red-600': props.camera.status === 'alarm',
  }
]);

const videoAreaClasses = computed(() => [
  {
    'bg-gray-200 flex items-center justify-center': props.camera.status === 'offline',
  }
]);

const statusText = computed(() => {
  switch (props.camera.status) {
    case 'online': return '在线';
    case 'alarm': return '在线';
    case 'offline': return '离线';
    case 'empty': return '待添加';
    default: return '未知';
  }
});

const statusLabel = computed(() => {
  switch (props.camera.status) {
    case 'online': return '在线';
    case 'alarm': return cameraStore.cameras.find(c => c.id === props.camera.id)?.alertMessage ;
    case 'offline': return '离线';
    case 'empty': return '待添加';
    default: return '未知';
  }
});

const statusLabelClasses = computed(() => [
  'text-white text-xs px-2 py-1 rounded-full flex items-center',
  {
    'bg-green-600/90': props.camera.status === 'online',
    'bg-red-600/90': props.camera.status === 'alarm',
    'bg-gray-500/90': props.camera.status === 'offline',
    'bg-blue-600/90': props.camera.status === 'empty',
  }
]);

const timeDisplay = computed(() => {
  if (props.camera.status === 'offline' && props.camera.offlineTime) {
    return `离线时间: ${props.camera.offlineTime}`;
  }
  return props.camera.currentTime || new Date().toLocaleTimeString();
});

const requestPlay = async () => {
  if (isVideoLoading.value || !videoRef.value) return;
  if (props.camera.status !== 'online' && props.camera.status !== 'alarm') return;

  isVideoLoading.value = true
  try {
    await nextTick(); // 等 DOM 就绪
    emit('playVideo', props.camera.title);
  } catch (e) {
    console.error('请求播放出错:', e);
  } finally {
    setTimeout(() => isVideoLoading.value = false, 1000); // 1秒后重置，避免重复
  }
};

//播放视频
onMounted(() => nextTick(requestPlay));
watch(() => props.camera.status, (newStatus) => {
  if (newStatus === 'online' || newStatus === 'alarm') {
    nextTick(requestPlay);
  }
});


</script>

<style scoped>
.camera-placeholder {
  background: linear-gradient(135deg, #f0f2f5 0%, #e6e9ec 100%);
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>

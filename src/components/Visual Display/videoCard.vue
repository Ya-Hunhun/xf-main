<template>
  <dv-border-box13 class="mt-20" :color="['#80f7fd', '#2c6c78']" backgroundColor="rgba(7, 31, 35, 0.5)">
    <div class="p-4 flex flex-col justify-center">
      <!-- 标题区域 -->
      <h3 class="text-lg md:text-xl font-semibold text-white mb-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i class="fa-solid fa-video text-[#04eef1] transition-transform duration-300 hover:scale-110"></i>
          <span>区域监控</span>
        </div>
      </h3>

      <!-- 摄像头容器 -->
      <div class="h-45 aspect-video flex items-center relative cursor-pointer bg-[#161d2a]"
        :style="cameraContainerClipPath" :class="videoAreaClasses">
        <div v-if="isCameraActive" class="relative w-full h-full">
          <video ref="videoRef" 
            class="w-full h-full object-cover" 
            :id="`video-${props.camera.id}`" 
            muted
            @loadstart="handleVideoLoadStart"
            @loadeddata="handleVideoLoaded"
            @error="handleVideoError">
          </video>
          <div v-if="isVideoLoading" class="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
            <div class="text-white text-center">
              <i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i>
              <p class="text-sm">正在加载视频流...</p>
            </div>
          </div>

          <!-- 状态标签 -->
          <div class="absolute top-2 right-2 z-20" :class="statusLabelClasses">
            <span :class="statusDotClasses" class="w-2 h-2 rounded-full mr-1"></span>
            {{ statusLabel }}
          </div>

          <!-- 底部信息遮罩 -->
          <div class="absolute inset-0 from-[#161d2a] to-transparent flex items-end z-10">
            <div class="p-3 w-full">
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="text-white font-medium text-sm">{{ camera.title }}</h4>
                  <p class="text-white/70 text-xs">{{ statusText }}</p>
                </div>
                <div class="flex space-x-2">
                  <button @click.stop="handleVideoExpand"
                    class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all">
                    <i class="fa-solid fa-expand"></i>
                  </button>
                  <button @click.stop="handleCameraMore"
                    class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all">
                    <i class="fa-solid fa-ellipsis-vertical"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 离线状态 -->
        <div v-else-if="camera.status === 'offline'"
          class="text-center flex flex-col items-center justify-center h-full w-full">
          <i class="fa-solid fa-video text-gray-400 text-4xl mb-2"></i>
          <p class="text-gray-500 text-sm">摄像头离线</p>
          <p class="text-gray-400 text-xs mt-1">{{ camera.offlineTime ? `离线时间: ${camera.offlineTime}` : '' }}</p>
        </div>

        <!--未添加状态-->
        <div v-else class="text-center flex flex-col items-center justify-center h-full w-full bg-black-50">
          <i class="fa-solid fa-plus text-gray-400 text-3xl mb-2"></i>
          <p class="text-gray-500 text-sm">暂未添加摄像头</p>
          <button @click.stop="handleGoToConfig"
            class="mt-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg transition-colors">
            <i class="fa-solid fa-plus mr-1"></i>
            添加摄像头
          </button>
        </div>
      </div>
    </div>
  </dv-border-box13>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import flvjs from 'flv.js';
interface Camera {
  id: number;
  title: string;
  sn: string;
  status: 'online' | 'offline' | 'alarm' | 'empty'; 
  area: string;
  imageUrl?: string;
  videoUrl?: string;
  currentTime?: string;
  alarmMessage?: string;
  offlineTime?: string;
}

const props = defineProps<{
  camera: Camera;
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const isVideoLoading = ref(false);
const videoError = ref(false);
const isReconnecting = ref(false);
const videoTimer = ref<NodeJS.Timeout | null>(null);
const playersMap = new Map<string, flvjs.Player>();


const isCameraActive = computed(() => ['online', 'alarm'].includes(props.camera.status));

const getVideoId = computed(() => `video-${props.camera.id}`);

const cameraContainerClipPath = computed(() => ({
  clipPath: `polygon(
    12px 0, calc(100% - 12px) 0, 
    100% 12px, 100% calc(100% - 12px), 
    calc(100% - 12px) 100%, 12px 100%, 
    0 calc(100% - 12px), 0 12px
  )`
}));

const videoAreaClasses = computed(() => ({
  'bg-gray-200': props.camera.status === 'offline', // 离线状态背景
  'cursor-default': props.camera.status === 'empty', // 空状态取消指针
}));

const statusText = computed(() => {
  const statusMap = {
    online: '在线',
    alarm: '报警中',
    offline: '离线',
    empty: '待添加'
  };
  return statusMap[props.camera.status] ?? '未知状态';
});

const statusLabel = computed(() => {
  if (props.camera.status === 'alarm') {
    return props.camera.alarmMessage || '异常报警';
  }
  return statusText.value;
});

const statusLabelClasses = computed(() => {
  const base = 'text-white text-xs px-2 py-1 rounded-full flex items-center';
  const statusStyles = {
    online: 'bg-green-600/90',
    alarm: 'bg-red-600/90',
    offline: 'bg-gray-500/90',
    empty: 'bg-blue-600/90'
  };
  return `${base} ${statusStyles[props.camera.status] ?? 'bg-gray-400/90'}`;
});

const statusDotClasses = computed(() => {
  const base = 'animate-pulse';
  return {
    online: `${base} bg-green-400`,
    alarm: `${base} bg-red-400`,
    offline: 'bg-gray-400',
    empty: 'bg-blue-400'
  }[props.camera.status] ?? 'bg-gray-400';
});


const handleGoToConfig = () => {
  window.location.href = '/jiankong';
};

//播放视频
const oldVideo = ref<any>()
const playVideo = async () => {
  const camera = props.camera;

  // 前置校验：仅自身合法性判断
  if (camera.sn && !camera.videoUrl) {
    try {
      const { inviteBySn } = await import('@/api/video/video');
      const response = await inviteBySn(camera.sn);

      if ((response as any)?.httpUrl) {
        camera.videoUrl = (response as any).httpUrl;
        console.log(`摄像头 ${camera.title} 视频URL获取成功: ${(response as any).httpUrl}`);
      } else {
        console.warn(`摄像头 ${camera.title} 未获取到视频URL`);
      }
    } catch (error) {
      console.error(`获取摄像头 ${camera.title} 视频URL失败:`, error);
    }
  }

  if (!flvjs.isSupported() || !camera.sn || !camera.videoUrl) {
    console.error('自身视频播放条件不满足', { sn: camera.sn, hasUrl: !!camera.videoUrl });
    isVideoLoading.value = false;
    return;
  }

  try {
    const videoId = getVideoId.value;
    const videoElement = videoRef.value || document.getElementById(videoId) as HTMLVideoElement;
    if (!videoElement) {
      console.error('找不到视频元素:', videoId);
      console.log('DOM中的所有video元素:', document.querySelectorAll('video'));
      return;
    }

    // 销毁旧播放器
    const isClear = ref(false)
    const cleanupOldPlayer = async () => {
      if (playersMap.has(oldVideo.value)) {
        const oldPlayer = playersMap.get(oldVideo.value)!;

        // 停止播放并清理
        oldPlayer.pause();
        oldPlayer.unload();

        // 等待一帧确保操作完成
        await new Promise(resolve => requestAnimationFrame(resolve));

        oldPlayer.destroy();
        playersMap.delete(videoId);

        // 重置视频元素
        videoElement.src = '';
        videoElement.load();

        // 再等待一帧确保视频元素重置完成
        await new Promise(resolve => requestAnimationFrame(resolve));
        isClear.value = true
        console.log('播放器清理完成', oldPlayer)
      }
    };

    // 先清理旧播放器，确保完成后再初始化新的
    await cleanupOldPlayer();
    if (isClear) {
      initPlayer(videoId, videoElement, camera.videoUrl);
    }

    async function initPlayer(videoId: string, videoElement: HTMLVideoElement, url: string) {
      // 创建自身新播放器
      const player = flvjs.createPlayer({
        type: 'flv',
        url: url,  // 这里改用传入的url参数，避免引用camera的可能变化的值
        hasAudio: false,
        isLive: true
      }, {
        autoCleanupSourceBuffer: true,
        enableWorker: false,
        enableStashBuffer: true,
        isLive: true,
        lazyLoad: false,
        stashInitialSize: 128
      });

      // 监听错误事件
      player.on('error', (error) => {
        console.error('播放器错误:', error);
        isVideoLoading.value = false;
      });

      // 附加视频元素并播放
      player.attachMediaElement(videoElement);
      player.load();
      playersMap.set(videoId, player);
      oldVideo.value = videoId

      await nextTick();

      try {
        await player.play();
        console.log('自身视频播放成功', videoId);
        isVideoLoading.value = false;
      } catch (playError) {
        // console.error('播放失败:', playError);
        isVideoLoading.value = false;
      }
    }
  } catch (error) {
    console.error('自身视频播放失败', error);
    isVideoLoading.value = false;
  }
};


const handleVideoLoadStart = () => {
  isVideoLoading.value = true;
  videoError.value = false;
};

const handleVideoLoaded = () => {
  isVideoLoading.value = false;
  videoError.value = false;

  if (videoTimer.value) clearInterval(videoTimer.value);
  videoTimer.value = setInterval(() => {
    const videoEl = videoRef.value;
    if (videoEl && videoEl.buffered.length > 0) {
      const bufferedEnd = videoEl.buffered.end(videoEl.buffered.length - 1);
      const currentTime = videoEl.currentTime;
      // 自身缓冲超过5秒时跳转
      if (bufferedEnd - currentTime > 5) {
        videoEl.currentTime = bufferedEnd - 1;
      }
    }
  }, 3000);
};

const handleVideoError = (error: Event) => {
  isVideoLoading.value = false;
  videoError.value = true;
  console.error('自身视频加载错误', error);
  handleReconnect(); // 仅自身重连
};

const handleReconnect = async () => {
  if (isReconnecting.value || !isCameraActive.value) return;

  isReconnecting.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 3000)); // 自身延迟重连
    await playVideo();
  } finally {
    isReconnecting.value = false;
  }
};

const handleVideoExpand = () => {
  const videoEl = videoRef.value;
  if (!videoEl) return;

  // 自身全屏逻辑（仅操作自身元素）
  if (videoEl.requestFullscreen) {
    videoEl.requestFullscreen().catch(err => console.error('自身全屏失败', err));
  } else if ((videoEl as any).webkitRequestFullscreen) {
    (videoEl as any).webkitRequestFullscreen();
  } else if ((videoEl as any).msRequestFullscreen) {
    (videoEl as any).msRequestFullscreen();
  }
};

const handleCameraMore = () => {
  console.log('自身摄像头更多操作', props.camera);
};

onMounted(async () => {
  await nextTick();
  if (isCameraActive.value) {
    isVideoLoading.value = true;
    await playVideo(); // 仅自身初始化播放 
  }
});

watch(() => props.camera.area, async () => {
  await playVideo(); // 自身状态变更后重新播放
})
</script>

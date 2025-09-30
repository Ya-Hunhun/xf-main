<template>
  <div class="bg-white rounded-xl shadow-card p-6 mb-6">
    <!-- 标题和操作栏 -->
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-lg font-semibold text-gray-800">实时视频监控</h3>
      <div class="flex items-center space-x-3">
        <!-- 区域筛选器 -->
        <div class="relative">
          <select 
            v-model="selectedArea" 
            :disabled="isLoadingAreas"
            class="appearance-none bg-gray-100 border-0 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">全部摄像头</option>
            <option v-if="isLoadingAreas" disabled>加载区域中...</option>
            <option v-for="area in availableAreas" :key="area.id" :value="area.id">{{ area.groupName }}</option>
          </select>
          <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <i class="fa-solid fa-chevron-down text-xs"></i>
          </div>
        </div>
        
        <!-- 添加摄像头按钮 -->
        <button 
          @click="handleAddCamera"
          class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 shadow-sm transition-all flex items-center"
        >
          <i class="fa-solid fa-plus mr-2"></i>
          <span>添加摄像头</span>
        </button>
      </div>
    </div>
    
    <!-- 视频网格 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- 有摄像头时显示摄像头列表 -->
      <template v-if="true">
        <LittleVideo
          v-if="filteredCameras.length > 0"
          v-for="camera in filteredCameras.slice(0,4)"
          :camera="camera"
          @reconnect="handleReconnect"
          @video-error="handleVideoError"
          @video-loaded="handleVideoLoaded"
          @connection-failed="handleConnectionFailed"
          @camera-click="handleCameraClick"
          @play-video="playVideo"
        />

        <div v-if="filteredCameras.length < 4"
          v-for="n in 4 - filteredCameras.length" 
          :key="`empty-${n}`"
          class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
        >
          <div class="aspect-video  bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-center">
            <i class="fa-solid fa-plus text-gray-400 text-3xl mb-2"></i>
            <p class="text-gray-500 text-sm mb-2">
              {{ isLoadingAreas ? '加载中...' : '暂未添加摄像头' }}
            </p>
            <button 
              v-if="!isLoadingAreas"
              @click="handleAddCamera"
              class="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg transition-colors"
            >
              <i class="fa-solid fa-plus mr-1"></i>
              添加摄像头
            </button>
          </div>
          
          <!-- 底部控制区 -->
          <div class="p-3 bg-white">
            <div class="text-center">
              <div class="text-xs text-gray-500">
                {{ getEmptyCardMessage(n) }}
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
    
    <!-- 查看更多按钮 -->
    <div class="mt-6 text-center">
      <button 
        @click="viewMore"
        class="bg-white hover:bg-gray-50 text-blue-600 border border-blue-600/30 rounded-lg px-4 py-2 transition-all flex items-center mx-auto cursor-pointer"
      >
        <span>查看更多摄像头</span>
        <i class="fa-solid fa-angle-right ml-2"></i>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import LittleVideo from './LittleVideo.vue';
import { useRouter } from 'vue-router';
import { use4916CameraStore } from '../store/4916camera';
import { inviteBySn } from '../api/video/video';
import { getCameraTree } from '../api/cameratree/cameratree';
import type { DeviceArea } from '../api/cameratree/type';
import flvjs from 'flv.js';
import { useEnvStore } from '@/store/environment';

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
  cameras: Camera[];
}

const props = defineProps<Props>();

// 发出事件
defineEmits<{
  'add-camera': [];
}>();
const router = useRouter();
const envStore = useEnvStore()
const viewMore = () => {
  router.push('/jiankong');
}

// 当前选择的区域
const selectedArea = ref('');

// 设备树区域数据
const deviceTreeAreas = ref<DeviceArea[]>([]);
const isLoadingAreas = ref(false);
// const isVideoLoading = ref()

// 可用区域选项（一级子树）
const availableAreas = computed(() => {
  // 获取没有父节点的顶级区域（一级子树）
  return deviceTreeAreas.value.filter(area => !area.parentGroupId);
});

// 根据选择的区域筛选摄像头
const filteredCameras = computed(() => {
  if (!selectedArea.value) {
    return props.cameras;
  }
  
  // 根据选择的区域ID筛选摄像头
  
  const selectedAreaData = envStore.areas.find(area => area.Id === Number(selectedArea.value));
  if (!selectedAreaData) {
    return props.cameras;
  }
  
  // 筛选出属于该区域的摄像头(包子区域)
  return props.cameras.filter(camera => {
    // 首先尝试通过SN匹配
    if ((camera as any).sn) {
      return selectedAreaData.areaAllCamera.includes((camera as any).id);
    }
  });
});

// 获取store实例
const cameraStore = use4916CameraStore();

// 视频事件处理

// 重连处理
const handleReconnect = async (sn: string) => {
  console.log('尝试重连摄像头:', sn);
  
  // 找到对应的摄像头
  const camera = props.cameras.find(cam => cam.sn === sn);

  if (camera && 'sn' in camera) {
    try {
      console.log(`重新获取摄像头 ${camera.title} 的视频URL`);
      const res = await inviteBySn(camera.sn as string);
      const response = res
      
      console.log(' API响应数据:', response);
      console.log(' 响应数据结构:', JSON.stringify(response, null, 2));
      
      if ((response as any)?.httpUrl) {
        console.log(`摄像头 ${camera.title} 重连成功，视频URL: ${(response as any).httpUrl}`);
        
        // 更新store中的视频URL
        // cameraStore.updateCameraVideoUrl(camera.sn as string, (response as any).httpUrl),
        // 更新摄像头状态为在线
        cameraStore.updateCameraStatusBySn(camera.sn as string, 'online')
        console.log(`摄像头 ${camera.title} 重连成功，无需刷新页面`);

      } else {
        console.error(`摄像头 ${camera.title} 重连失败，无法获取视频URL`);
        console.error('📡 响应数据详情:', {
          response,
          responseKeys: response ? Object.keys(response) : 'no response',
          httpUrl: (response as any)?.httpUrl,
          hasHttpUrl: !!(response as any)?.httpUrl
        });
      }
      
      
    } catch (error) {
      console.error(`重连摄像头 ${camera.title} 失败:`, error);
    }
  }
};

const handleVideoError = (error: Event) => {
  console.error('视频加载错误:', error);
  // 这里可以显示错误提示或者尝试重新加载
};

const handleVideoLoaded = () => {
  console.log('视频加载成功');
  // 这里可以更新UI状态或者发送成功事件
};

const handleConnectionFailed = (sn: string) => {
  console.log('视频连接失败，设备应设置为离线:', sn);
  
  // 找到对应的摄像头并设置为离线状态
  const camera = props.cameras.find(cam => cam.sn === sn);
  if (camera && 'sn' in camera) {
    cameraStore.updateCameraStatusBySn(camera.sn as string, 'offline');
    console.log(`摄像头 ${camera.title} 已设置为离线状态`);
  }
};

// 处理摄像头点击事件
const handleCameraClick = (cameraInfo: { title: string }) => {
  console.log('点击摄像头:', cameraInfo);
  // 跳转到视频监控页面
  router.push('/jiankong');
};

// 处理添加摄像头按钮点击
const handleAddCamera = () => {
  console.log('点击添加摄像头按钮');
  // 跳转到视频监控页面
  router.push('/jiankong');
};

// 获取空卡片消息
const getEmptyCardMessage = (cardIndex: number) => {
  if (isLoadingAreas.value) {
    return '加载中...';
  }
  
  if (cardIndex === 1 && filteredCameras.value.length === 0) {
    if (selectedArea.value) {
      const selectedAreaData = deviceTreeAreas.value.find(area => area.id === selectedArea.value);
      return selectedAreaData 
        ? `${selectedAreaData.groupName}区域暂无摄像头`
        : '该区域暂无摄像头';
    }
    return '点击上方按钮添加摄像头';
  }
  
  return ''; // 其他卡片不显示文字
};

// 加载设备树数据
const loadDeviceTree = async () => {
  try {
    isLoadingAreas.value = true;
    console.log(' 加载设备树数据...');
    const response = await getCameraTree();
    
    if (response) {
      deviceTreeAreas.value = response;
      console.log(' 设备树数据加载成功:', response);
    } else {
      console.error(' 加载设备树数据失败:', response.message);
    }
  } catch (error) {
    console.error(' 加载设备树数据失败:', error);
  } finally {
    isLoadingAreas.value = false;
  }
};


const playersMap = new Map<string, flvjs.Player>()

const errorHandler = (errorType: any, errorDetail: any, errorInfo: any) => {
  console.error('FLV播放器错误:', { errorType, errorDetail, errorInfo });
};


const safeDestroyPlayer = (videoId: string) => {
  const player = playersMap.get(videoId);
  if (!player) return;
  try {
    // 停止播放 + 解绑事件 + 销毁实例
    player.pause();
    player.off('error',errorHandler); // 移除错误监听，避免残留回调
    player.detachMediaElement(); // 解绑视频元素
    player.destroy(); // 销毁播放器，释放 SourceBuffer
    // 清空视频元素 src（释放 URL）
    const videoElement = document.getElementById(videoId) as HTMLVideoElement;
    if (videoElement) {
      URL.revokeObjectURL(videoElement.src);
      videoElement.src = '';
    }
  } catch (e) {
    console.error('销毁播放器出错:', e);
  } finally {
    playersMap.delete(videoId); // 从地图移除，避免重复操作
  }
};

const playVideo = (title: string) => {
  const camera = filteredCameras.value.find(c => c.title === title);
  if (!camera || !camera.videoUrl) return;

  const videoId = `video-${camera.id}`;
  const videoElement = document.getElementById(videoId) as HTMLVideoElement;
  if (!videoElement) return;

  // 关键：播放前先销毁同一视频的旧实例（避免冲突）
  safeDestroyPlayer(videoId);

  // 简化 FLV 配置，只保留核心参数
  const player = flvjs.createPlayer(
    { type: 'flv', url: camera.videoUrl, hasAudio: false, isLive: true },
    { autoCleanupSourceBuffer: true, isLive: true, lazyLoad: false } // 自动清理缓冲（防 SourceBuffer 残留）
  );

  // 错误拦截：避免崩溃
// player.on(flvjs.Events.ERROR, (errType: ErrorTypes, errDetail: ErrorDetails) => {
//   console.error('视频错误类型:', ErrorTypes[errType]);
//   console.error('视频错误详情:', ErrorDetails[errDetail]);
//   safeDestroyPlayer(videoId); // 出错时立即销毁
// });

  // 绑定播放
  player.attachMediaElement(videoElement);
  player.load();
  playersMap.set(videoId, player); // 存入地图

  // 简化播放逻辑
  setTimeout(() => {
    try {
      player.play(); // 同步函数，无返回值
    } catch (err) {
      console.error('播放失败:', err);
      safeDestroyPlayer(videoId);
    }
  }, 500);
};

onUnmounted(() => {
  playersMap.forEach((_, videoId) => safeDestroyPlayer(videoId));
});

// 组件挂载时加载设备树数据
onMounted(() => {
  loadDeviceTree();
});

</script>

<style scoped>
.shadow-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
</style>

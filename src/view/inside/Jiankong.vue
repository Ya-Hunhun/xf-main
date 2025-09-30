<template>
  <div class="flex h-full">
    <!-- 左侧设备树组件 -->
    <CameraTree v-if="showDeviceTree"
      :device-tree-areas="deviceTreeAreas" 
      :expanded-nodes="expandedNodes"
      :selected-device="selectedDevice" 
      @add-node="showAddNodeModal = true" 
      @add-camera="handleAddCamera"
      @select-device="selectDevice" 
      @add-device-to-monitor="addDeviceToMonitor" 
      @toggle-node="toggleNode"
      @delete-folder="deleteFolderFromTree" 
      @delete-device="deleteDeviceFromTree" />
    <!-- 右侧监控内容组件 -->
    <MonitoringContent 
      :cameras="cameras" 
      :current-view="currentView" 
      :camera-filter="cameraFilter"
      :device-tree-areas="deviceTreeAreas"
      @change-view="changeView" 
      @filter-change="handleNodeFilter"
      @play-video="playVideo" 
      @remove-camera="removeCamera" 
      @show-device-selector="showDeviceSelectorModal = true" />

    <!-- 添加区域模态框 -->
    <div v-if="showAddNodeModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="showAddNodeModal = false"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">添加区域</h3>
            <button @click="showAddNodeModal = false" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>

          <div class="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4 ">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">区域名称</label>
              <input v-model="newNode.name" type="text" placeholder="请输入节点名称"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">分组区域编码</label>
              <input v-model="newNode.areaCode" type="text" placeholder=""
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">分组类型</label>
              <input v-model="newNode.type" type="text" placeholder=""
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">经度</label>
              <input v-model="newNode.longitude" type="text" placeholder=""
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">分组地址</label>
              <input v-model="newNode.address" type="text" placeholder=""
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>


            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">纬度</label>
              <input v-model="newNode.latitude" type="text" placeholder=""
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">分组描述</label>
              <input v-model="newNode.groupDescription" type="text" placeholder=""
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                {{ newNode.type === 'device' ? '所属区域' : '父文件夹' }}
              </label>
              <select v-model="newNode.parentId"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="">监控中心</option>
                <option v-for="node in getSelectableParentNodes()" :key="node.id" :value="node.id">
                  {{ '　'.repeat(node.level || 0) }}{{ node.name }}
                </option>
              </select>
            </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button @click="showAddNodeModal = false"
              class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              取消
            </button>
            <button @click="addNode"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              添加节点
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加摄像头模态框 -->
    <div v-if="showAddCameraModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="showAddCameraModal = false"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">添加摄像头</h3>
            <button @click="showAddCameraModal = false" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">摄像头名称</label>
              <input v-model="newCamera.name" type="text" placeholder="请输入节点名称"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备用户名</label>
              <input v-model="newCamera.username" type="text" placeholder="请输入设备用户名"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备密码</label>
              <input v-model="newCamera.password" type="text" placeholder="请输入设备密码"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备类型</label>
              <input v-model="newCamera.type" type="text" placeholder="请输入设备类型"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备SN</label>
              <input v-model="newCamera.sn" type="text" placeholder="请输入设备SN"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
          </div>
          <div class="flex justify-end space-x-3 mt-6">
            <button @click="showAddCameraModal = false"
              class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              取消
            </button>
            <button @click="addCamera()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              添加摄像头
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 设备选择器模态框 -->
    <div v-if="showDeviceSelectorModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="showDeviceSelectorModal = false; searchWord = ''"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">选择要添加的摄像头</h3>
            <button @click="showDeviceSelectorModal = false; searchWord = ''" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>


          <input v-model="searchWord" type="text" placeholder="输入区域名称搜索"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div class="space-y-4 h-96 mt-4 overflow-y-auto">
            <div v-for="area in filterCamera()" :key="area.id" class="border border-gray-200 rounded-lg p-4">
              <h4 class="font-medium text-gray-700 mb-3 flex items-center">
                <i class="fa-solid fa-layer-group text-green-600 mr-2"></i>
                {{ area.fullPath }}{{  }}
              </h4>
              <div class="grid grid-cols-1 gap-2">
                <div  v-for="camera in getAvailableDevices(area.cameras)" :key="camera.id"
                  class="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <div class="flex items-center">
                      <div class="w-3 h-3 rounded-full mr-3" :class="{
                        'bg-green-500': camera.status === 'online',
                        'bg-gray-400': camera.status === 'offline',
                      }"></div>
                      <div>
                        <div class="font-medium text-gray-800">{{ camera.cameraName }}</div>
                        <!-- <div class="text-sm text-gray-500">{{ camera.status === 'online' ? '在线' :
                          camera.status === 'offline' ? '离线' : '报警' }}</div> -->
                      </div>
                    </div>
                  <button @click="addDeviceFromSelector(camera.id)"
                    class="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors">
                    添加
                  </button>
                </div>
              </div>
              <div v-if="area.cameras.length === 0" class="text-gray-500 text-center py-4">
                该区域暂无摄像头
              </div>
              <div v-else-if="getAvailableDevices(area.cameras).length === 0" class="text-gray-500 text-center py-4">
                该区域所有摄像头都已添加到监控
              </div>
            </div>
            <div v-if="filterCamera().length === 0" class="text-gray-500 text-center py-4">
              不存在该区域
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 查看摄像头信息模态框 -->
     
  </div>
</template>

<script setup lang="ts">
//#region 导入依赖
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import flvjs from 'flv.js';
import { inviteBySn, byeBySn } from '../../api/video/video';
import {
  getCameraTree,
  addNode as addNodeApi,
  addCamera as addCameraApi,
  deleteNode as deleteNodeApi,
  deleteCamera as deleteCameraApi,
  getCameraDetail,
} from '../../api/cameratree/cameratree';
import { use4916CameraStore } from '../../store/4916camera';
// import { cameraWebSocket } from '../../websocket';
import CameraTree from '../../components/CameraTree.vue';
import MonitoringContent from '../../components/MonitoringContent.vue';
import { WSClient } from '@/websocket/xfWebsocket';
//#endregion

//#region 类型定义
// 定义摄像头接口
interface Camera {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: 'online' | 'offline' |'alarm';
  temperature?: string;
  humidity?: string;
  voltage?: string;
  current?: string;
  time: string;
  alert: boolean;
  alertMessage?: string;
}

// 设备树区域数据结构

interface DeviceArea {
  id: number;
  groupName: string;
  cameras: Camera[];
  parentGroupId?: number; // 父节点ID，支持嵌套结构
  nodeType?: string; // 节点类型
  createTime?: string;
  updateTime?: string;
  children?:DeviceArea[]
  fullPath?:string;
}
//#endregion

//#region Store和状态管理
// 使用 4916camera store
const cameraStore = use4916CameraStore();

// 从 store 中获取数据
const cameras = computed(()=>cameraStore.cameras)// 使用visibleCameras，只显示当前视图对应数量的摄像头
const currentView = computed(() => cameraStore.currentView);

// 状态管理
const cameraFilter = ref('all');
//#endregion

//#region 设备树相关状态
// const searchText = ref('');
const expandedNodes = ref(new Set(['root'])); // 默认展开根节点
const selectedDevice = ref<Camera | null>(null);
const showDeviceTree = ref(true); // 控制设备树显示/隐藏
const showAddNodeModal = ref(false); // 控制添加节点模态框
const showAddCameraModal = ref(false);// 控制添加摄像头模态框
const showDeviceSelectorModal = ref(false); // 控制设备选择器模态框

// 新节点表单数据
const newNode = ref({
  name: '',
  areaCode:'',
  type: '',
  longitude:'',
  latitude:'',
  address:'',
  groupDescription:'',
  sn: '',
  parentId: ''
});
const newCamera = ref({
  name:'',
  username:'',
  password:'',
  type:'',
  sn:'',
  parentId:''
})

// 初始化为空数组，从API获取数据
const deviceTreeAreas = ref<DeviceArea[]>([]);
//#endregion

//#region 视频播放器管理
const playersMap = new Map<string, any>();
const keyMap = new Map<string, string>();
const videoTimers = ref<Array<{ sn: string; timer: any }>>([]);
const reconnectCounts = new Map<string, number>(); // 重连计数
const hasInitialAutoPlay = ref(false); // 标记是否已进行过初始自动播放
const manualPlayAttempts = new Set<string>(); // 记录手动播放过的摄像头
const lastFrameTime = new Map<string, number>(); // 记录每个摄像头最后帧时间
const freezeTimers = new Map<string, any>(); // 卡顿检测定时器
const errorProcessing = new Set<string>(); // 正在处理错误的摄像头，防止重复处理
const freezeTimeout = 60000; // 卡顿超时时间：1分钟
const searchWord = ref()
//#endregion


//#region 设备树相关方法
const toggleNode = (nodeId: string) => {
  if (expandedNodes.value.has(nodeId)) {
    expandedNodes.value.delete(nodeId);
  } else {
    expandedNodes.value.add(nodeId);
  }
};

const selectDevice = (device: Camera) => {
  selectedDevice.value = device;
};

// 从设备树添加设备到监控区域
const addDeviceToMonitor = async (device: Camera) => {
  try {
    console.log(device,'=======device=====')
    device.status = "online"
    console.log(`从设备树添加摄像头到监控: ${device.status}`);

    // 使用 store 添加摄像头，store 会自动处理重复检查和路数限制
    const success = cameraStore.addCamera(device);
    if (!success) {
      console.log(`摄像头 ${device.name} 已存在于监控列表中`);
      // 如果已存在，直接播放
      await playVideo(device.sn, true);
      return;
    }

    // 同步设备树
    await syncDeviceTree();

    // 开始播放新添加的摄像头
    await nextTick(); // 等待DOM更新1
    await playVideo(device.sn, true); // 标记为手动播放
    console.log(`摄像头 ${device.name} 已添加到监控并开始播放`);
  } catch (error) {
    console.error('添加摄像头到监控失败:', error);
  }
};

//#endregion

//#region 数据同步方法
// 同步摄像头数据到设备树
const syncDeviceTree = async () => {
  try {
    // 收集需要更新的摄像头状态
    const statusUpdates: Array<{
      sn: string;
      status: 'online' | 'offline' | 'alarm';
      time?: string;
      alert?: boolean;
      alertMessage?: string;
    }> = [];

    // 从 store 中获取摄像头数据并收集到更新列表
    cameraStore.cameras.forEach(camera => {
      statusUpdates.push({
        sn: camera.sn,
        status: 'alarm',
        time: camera.time,
        alert: camera.alert,
        alertMessage: camera.alertMessage
      });
    });

    // 如果有状态更新，批量调用API
    if (statusUpdates.length > 0) {
      // const response = await batchUpdateCameraStatus(statusUpdates);
      // if (response.success) {
      //   console.log('摄像头状态同步成功');
      // } else {
      //   console.error('摄像头状态同步失败:', response.message);
      // }
    }

    // 同时更新本地设备树数据（保持UI响应性）
    cameraStore.cameras.forEach(camera => {
      deviceTreeAreas.value.forEach(area => {
        const device = area.cameras.find(d => d.sn === camera.sn);
        if (device) {
          // 同步状态信息
          // device.status = camera.status;
          device.id = camera.id;
          device.time = camera.time;
          device.temperature = camera.temperature;
          device.humidity = camera.humidity;
          device.alert = camera.alert;
          device.alertMessage = camera.alertMessage;
        }
      });
    });
  } catch (error) {
    console.error('同步摄像头状态失败:', error);
    // 如果API调用失败，仍然进行本地同步
    cameraStore.cameras.forEach(camera => {
      deviceTreeAreas.value.forEach(area => {
        const device = area.cameras.find(d => d.sn === camera.sn);
        if (device) {
          device.status = camera.status;
          device.time = camera.time;
          device.temperature = camera.temperature;
          device.humidity = camera.humidity;
          device.alert = camera.alert;
          device.alertMessage = camera.alertMessage;
        }
      });
    });
  }
};
//#endregion

//#region 视图和筛选方法
const changeView = async (view: number) => {
  // 使用 store 的 changeView 方法，它会自动处理摄像头数量的调整
  cameraStore.changeView(view);

  // 注意：这里可能需要关闭被移除的摄像头的视频流
  // 但是 store 的 changeView 方法已经处理了摄像头的移除
  // 我们只需要确保 UI 同步即可
  console.log(`视图切换完成，当前监控摄像头数量: ${cameraStore.cameraCount}/${view}`);
};

const handleNodeFilter = (nodeId: string) => {
  cameraFilter.value = nodeId;
  console.log(`切换到节点筛选: ${nodeId}`);
};
//#endregion

//#region 视频播放相关方法
// 自动播放所有离线摄像头（仅首次进入时）
const autoPlayAllCameras = async () => {
  if (hasInitialAutoPlay.value) {
    console.log('已进行过初始自动播放，跳过');
    return;
  }

  // const offlineCameras = cameraStore.cameras.filter(camera => camera.status === 'offline');
  // console.log(`首次进入页面，开始自动播放 ${offlineCameras.length} 个离线摄像头`);

  // 使用 Promise.allSettled 并发播放，避免一个失败影响其他
  const playPromises = cameraStore.cameras.map(async (camera) => {
    try {
      await nextTick(); // 确保DOM已更新
      // 记录为初始自动播放（在播放前记录，确保后续断线可以重连）
      manualPlayAttempts.add(camera.sn);
      await playVideo(camera.sn);
      console.log(`初始自动播放摄像头 ${camera.name} 成功`);
    } catch (error) {
      console.error(`初始自动播放摄像头 ${camera.name} 失败:`, error);
    }
  });

  await Promise.allSettled(playPromises);
  hasInitialAutoPlay.value = true;
  console.log('初始自动播放完成');
};

// 处理加载超时
const handleLoadingTimeout = (sn: string) => {
  console.log(`摄像头 ${sn} 加载超时，设置为离线状态`);

  
  console.log(' DOM中的所有video元素:', document.querySelectorAll('video'));
  // 销毁播放器
  destroyFlv(sn);

  // 使用 store 设置为离线状态
  cameraStore.updateCameraStatusBySn(sn, 'offline');

  // 同步设备树状态
  syncDeviceTree();

  // 从手动播放记录中移除，要求重新手动播放
  manualPlayAttempts.delete(sn);
};

// 处理网络错误（包括500错误）
const handleNetworkError = (sn: string) => {
  console.log(` handleNetworkError被调用: 摄像头 ${sn} 发生网络错误，立即设置为离线`);

  // 立即销毁播放器并设置离线状态
  destroyFlv(sn);

  // 使用 store 立即设置为离线状态
  const camera = cameraStore.getCameraBySn(sn);
  if (camera) {
    console.log(` 找到摄像头 ${camera.name}，当前状态: ${camera.status}，设置为离线`);
    cameraStore.updateCameraStatusBySn(sn, 'offline');
    console.log(` 摄像头 ${camera.name} 状态已更新为离线`);
  } else {
    console.error(` 未找到SN为 ${sn} 的摄像头`);
  }

  // 同步设备树状态
  syncDeviceTree();
  console.log(` 设备树状态已同步`);

  // 从手动播放记录中移除，要求重新手动播放
  manualPlayAttempts.delete(sn);
  console.log(` 已从手动播放记录中移除摄像头 ${sn}`);
};

// 处理SourceBuffer错误
const handleSourceBufferError = (sn: string) => {
  console.log(`摄像头 ${sn} 发生SourceBuffer错误，立即设置为离线`);

  // 立即销毁播放器并设置离线状态
  destroyFlv(sn);

  // 使用 store 立即设置为离线状态
  cameraStore.updateCameraStatusBySn(sn, 'offline');

  // 同步设备树状态
  syncDeviceTree();
};

// 处理播放错误
const handlePlayError = (sn: string) => {
  console.log(`摄像头 ${sn} 播放错误，设置为离线状态`);

  // 销毁播放器
  destroyFlv(sn);

  // 使用 store 设置为离线状态
  cameraStore.updateCameraStatusBySn(sn, 'offline');

  // 同步设备树状态
  syncDeviceTree();

  // 从手动播放记录中移除，要求重新手动播放
  manualPlayAttempts.delete(sn);
};

// 处理API错误
const handleApiError = (sn: string) => {
  console.log(`摄像头 ${sn} API错误，设置为离线状态`);

  // 使用 store 设置为离线状态
  cameraStore.updateCameraStatusBySn(sn, 'offline');

  // 同步设备树状态
  syncDeviceTree();

  // 从手动播放记录中移除，要求重新手动播放
  manualPlayAttempts.delete(sn);
};

// 处理其他错误
const handleOtherError = (sn: string, errorType: any, errorDetail: any, errorInfo: any) => {
  console.error(`摄像头 ${sn} 发生其他错误:`, { errorType, errorDetail, errorInfo });

  // 销毁播放器
  destroyFlv(sn);

  // 延迟处理离线状态，避免立即重复调用
  setTimeout(() => {
    reconnectCamera(sn);
  }, 5000);
};

// 播放视频
const playVideo = async (sn: string, isManualPlay: boolean = false) => {
  // 如果是手动播放，记录该摄像头
  if (isManualPlay) {
    manualPlayAttempts.add(sn);
    console.log(`手动播放摄像头: ${sn}`);
  }

  // 设置加载超时定时器（1分）
  const loadingTimeoutId = setTimeout(() => {
    console.warn(`摄像头 ${sn} 加载超时（60秒），设置为离线状态`);
    handleLoadingTimeout(sn);
  }, 10000); // 90秒超时

  try {
    console.log(' 开始播放视频, sn:', sn);

    // 先清理已存在的播放器
    if (playersMap.has(sn)) {
      console.log(' 清理已存在的播放器');
      destroyFlv(sn);
    }

    // 检查flv.js支持
    if (!flvjs.isSupported()) {
      console.error(' 浏览器不支持flv.js');
      clearTimeout(loadingTimeoutId);
      return;
    }

    const response: any = await inviteBySn(sn);
    console.log('📡 API响应:', response);

    if (response?.httpUrl) {
      console.log('🔗 获取到视频流地址:', response.httpUrl);
      //保存视频到store中
      
      await nextTick();
      const videoId = `video-${cameras.value.find(c => c.sn === sn)?.id}`;
      const videoElement = document.getElementById(videoId) as HTMLVideoElement;

      if (!videoElement) {
        console.error(' 找不到视频元素:', videoId);
        console.log(' DOM中的所有video元素:', document.querySelectorAll('video'));
        clearTimeout(loadingTimeoutId);
        return;
      }

      console.log(' 找到视频元素:', videoElement);

      // 创建 FLV 播放器
      console.log(' 创建FLV播放器，配置:', {
        type: 'flv',
        url: response.httpUrl,
        hasAudio: false,
        isLive: true,
      });

      const player = flvjs.createPlayer({
        type: 'flv',
        url: response.httpUrl,
        hasAudio: false,
        isLive: true,
      }, {
        autoCleanupSourceBuffer: true,
        enableWorker: false,
        enableStashBuffer: true,
        isLive: true,
        lazyLoad: false,
      });

      // 添加播放器事件监听
      player.on(flvjs.Events.ERROR, (errorType, errorDetail, errorInfo) => {
        console.error(' FLV播放器错误:', {
          errorType,
          errorDetail,
          errorInfo
        });

        // 清除加载超时定时器
        clearTimeout(loadingTimeoutId);

        //  强制设置离线状态作为备用方案
        const camera = cameras.value.find(c => c.sn === sn);
        if (camera) {
          console.log(` 强制备用方案: 设置摄像头 ${camera.name} 为离线状态`);
          camera.status = 'offline';
          syncDeviceTree();
        }

        // 检查是否是网络错误（包括500错误）
        // 根据你的错误日志：errorType: 'NetworkError', errorDetail: 'HttpStatusCodeInvalid'
        if (errorType === 'NetworkError' ||
          errorDetail === 'HttpStatusCodeInvalid' ||
          (errorInfo && errorInfo.code === 500) ||
          (errorInfo && errorInfo.toString().includes('500')) ||
          (errorInfo && errorInfo.toString().includes('HttpStatusCodeInvalid'))) {
          console.log(`摄像头 ${sn} 发生网络错误（500或其他网络问题），立即设置为离线`);
          console.log(`错误详情: errorType=${errorType}, errorDetail=${errorDetail}, errorInfo=`, errorInfo);
          handleNetworkError(sn);
          return;
        }

        // 检查是否是SourceBuffer appendBuffer错误，立即设置为离线
        if (errorInfo && errorInfo.toString().includes('appendBuffer')) {
          console.log(`摄像头 ${sn} 发生SourceBuffer错误，立即设置为离线`);
          handleSourceBufferError(sn);
          return;
        }

        // 其他错误继续使用原有的处理逻辑
        console.log(`摄像头 ${sn} 发生其他类型错误，使用通用处理`);
        handleOtherError(sn, errorType, errorDetail, errorInfo);
      });

      player.on(flvjs.Events.LOADING_COMPLETE, () => {
        console.log(' 视频加载完成');
        // 加载完成，清除超时定时器
        clearTimeout(loadingTimeoutId);
      });

      player.on(flvjs.Events.RECOVERED_EARLY_EOF, () => {
        console.log(' 视频流恢复');
      });

      console.log(' 绑定视频元素:', videoId);
      player.attachMediaElement(videoElement);

      console.log(' 开始加载视频流');
      player.load();

      playersMap.set(sn, player);
      keyMap.set(sn, videoId);

      setTimeout(() => {
        console.log(' 开始播放视频');
        try {
          const playPromise = player.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise.then(() => {
              console.log(' 视频播放成功');
              // 播放成功，清除超时定时器和重置重连计数
              clearTimeout(loadingTimeoutId);
              reconnectCounts.set(sn, 0);
              // 播放成功后再启动监听和定时器
              listenVideo(sn);

              // 设置视频跳转定时器
              const timer = setInterval(() => {
                jumpToEndBuffer(videoElement);
              }, 5000); // 增加间隔到5秒

              videoTimers.value.push({ sn, timer });
            }).catch((error: any) => {
              console.error(' 视频播放失败:', error);
              clearTimeout(loadingTimeoutId);
              handlePlayError(sn);
            });
          }
        } catch (error) {
          console.error(' 视频播放异常:', error);
          clearTimeout(loadingTimeoutId);
          handlePlayError(sn);
        }
      }, 1000);

      // 更新摄像头状态
      const camera = cameras.value.find(c => c.sn === sn);
      if (camera) {
        // 使用 store 更新摄像头状态
        cameraStore.updateCameraStatusBySn(sn, 'online');
      }
    } else {
      console.warn(' API响应中没有httpUrl字段');
      clearTimeout(loadingTimeoutId);
      handleApiError(sn);
    }
  } catch (error) {
    console.error(' 播放视频失败:', error);
    clearTimeout(loadingTimeoutId);
    handlePlayError(sn);
  }
};

// 关闭视频
const closeVideo = async (sn: string) => {
  try {
    await byeBySn(sn);
    destroyFlv(sn);
  } catch (error) {
    console.error('关闭视频失败:', error);
  }
};

// 销毁播放器
const destroyFlv = (sn: string) => {
  // 检查播放器是否已经被销毁，避免重复销毁
  if (!playersMap.has(sn) && !keyMap.has(sn)) {
    console.log(`播放器 ${sn} 已经被销毁过了，跳过重复销毁`);
    return;
  }
  

  const player = playersMap.get(sn);
  const videoId = keyMap.get(sn);

  if (player) {
    try {
      player.pause();
      player.unload();
      player.detachMediaElement();
      player.destroy();
    } catch (error) {
      console.warn(`销毁播放器 ${sn} 时出错:`, error);
    }
    playersMap.delete(sn);
  }

  if (videoId) {
    const videoElement = document.getElementById(videoId) as HTMLVideoElement;
    if (videoElement) {
      try {
        videoElement.pause();
        videoElement.src = '';
        videoElement.load();
      } catch (error) {
        console.warn(`重置视频元素 ${sn} 时出错:`, error);
      }
    }
    keyMap.delete(sn);
  }

  // 清除定时器
  const timerIndex = videoTimers.value.findIndex(item => item.sn === sn);
  if (timerIndex !== -1) {
    clearInterval(videoTimers.value[timerIndex].timer);
    videoTimers.value.splice(timerIndex, 1);
  }

  // 清除卡顿检测定时器
  const freezeTimer = freezeTimers.get(sn);
  if (freezeTimer) {
    clearTimeout(freezeTimer);
    freezeTimers.delete(sn);
  }

  // 清除帧时间记录
  lastFrameTime.delete(sn);
  lastFrameTime.delete(sn + '_frames');

  // 更新摄像头状态
  const camera = cameras.value.find(c => c.sn === sn);
  if (camera) {
    // 使用 store 更新摄像头状态
    cameraStore.updateCameraStatusBySn(sn, 'offline');
  }

  console.log(`播放器 ${sn} 已销毁`);
};

// 开始卡顿检测
const startFreezeDetection = (sn: string) => {
  // 清除之前的定时器
  const existingTimer = freezeTimers.get(sn);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  // 设置新的卡顿检测定时器
  const timer = setTimeout(() => {

    console.warn(`摄像头 ${sn} 卡顿超过1分钟，标记为离线`);

    // 销毁播放器
    destroyFlv(sn);

    // 调用重连逻辑（实际上是设置离线状态）
    reconnectCamera(sn);

    // 清除卡顿检测
    freezeTimers.delete(sn);
    lastFrameTime.delete(sn);
  }, freezeTimeout);

  freezeTimers.set(sn, timer);
  lastFrameTime.set(sn, Date.now());
};

// 重置卡顿检测
const resetFreezeDetection = (sn: string) => {
  const existingTimer = freezeTimers.get(sn);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  // 重新开始检测
  startFreezeDetection(sn);
};

// 监听视频事件
const listenVideo = (sn: string) => {
  const player = playersMap.get(sn);
  const videoId = keyMap.get(sn);

  if (!player || !videoId) return;

  const videoElement = document.getElementById(videoId) as HTMLVideoElement;
  if (!videoElement) return;

  // 开始卡顿检测
  startFreezeDetection(sn);

  // 处理错误的统一函数
  const handleError = (errorType: string, error: any) => {
    // 防止同一个摄像头的错误被重复处理
    if (errorProcessing.has(sn)) {
      console.log(`摄像头 ${sn} 正在处理错误，跳过重复处理`);
      return;
    }

    errorProcessing.add(sn);
    console.error(`${errorType}:`, error);

    // 检查是否是网络错误（包括500错误）
    if (error && (
      error.toString().includes('500') ||
      error.toString().includes('HttpStatusCodeInvalid') ||
      (error.errorType === 'NetworkError') ||
      (error.errorDetail === 'HttpStatusCodeInvalid')
    )) {
      console.log(`摄像头 ${sn} 发生网络错误，立即设置为离线`);
      handleNetworkError(sn);
      errorProcessing.delete(sn);
      return;
    }

    // 检查是否是SourceBuffer appendBuffer错误
    const isSourceBufferError = error && (
      error.toString().includes('appendBuffer') ||
      (error.errorInfo && error.errorInfo.toString().includes('appendBuffer'))
    );

    if (isSourceBufferError) {
      console.log(`摄像头 ${sn} 发生SourceBuffer错误，立即设置为离线`);
      handleSourceBufferError(sn);
      errorProcessing.delete(sn);
      return;
    }

    // 其他错误继续使用延迟处理
    handleOtherError(sn, errorType, error, error);
    errorProcessing.delete(sn);
  };

  // 监听视频错误
  videoElement.addEventListener('error', (e) => {
    handleError('视频错误', e);
  });

  // 监听播放器错误
  player.on(flvjs.Events.ERROR, (errorType: any, errorDetail: any, errorInfo: any) => {
    handleError('播放器错误', { errorType, errorDetail, errorInfo });
  });

  // 监听视频时间更新 - 检测是否有新帧
  videoElement.addEventListener('timeupdate', () => {
    // 有新的时间更新，说明视频在正常播放
    resetFreezeDetection(sn);
  });

  // 监听视频统计信息
  player.on('statistics_info', (res: any) => {
    const currentFrames = res.decodedFrames || 0;
    const lastFrames = lastFrameTime.get(sn + '_frames') || 0;

    // 如果帧数有增加，重置卡顿检测
    if (currentFrames > lastFrames) {
      lastFrameTime.set(sn + '_frames', currentFrames);
      resetFreezeDetection(sn);
    }
  });
};

// 重连摄像头
const reconnectCamera = async (sn: string) => {
  console.log(`摄像头 ${sn} 进入离线状态，需要手动点击播放才能重新连接`);

  // 使用 store 设置为离线状态
  // cameraStore.updateCameraStatusBySn(sn, 'offline');

  // 从手动播放记录中移除，要求重新手动播放
  manualPlayAttempts.delete(sn);

  // 重置重连计数
  reconnectCounts.delete(sn);
};

// 跳转到视频末尾
const jumpToEndBuffer = (videoElement: HTMLVideoElement) => {
  if (videoElement.buffered.length > 0) {
    const end = videoElement.buffered.end(0);
    const current = videoElement.currentTime;
    const diff = end - current;

    const diffCritical = 10;
    const diffSpeedUp = 5;
    const maxPlaybackRate = 1;
    let playbackRate = 1.0;

    if (diff > diffCritical) {
      videoElement.currentTime = end - 2;
    } else if (diff > diffSpeedUp) {
      playbackRate = Math.min(diff / diffSpeedUp, maxPlaybackRate);
    }

    videoElement.playbackRate = playbackRate;

    if (videoElement.paused) {
      videoElement.play();
    }
  }
};

// 移除摄像头
const removeCamera = async (id: number) => {
  const camera = cameraStore.getCameraBySn(cameras.value.find(c => c.id === id)?.sn || '');
  if (camera) {
    // 如果摄像头正在播放，先关闭视频
    if (camera.status === 'online') {
      try {
        await closeVideo(camera.sn);
      } catch (error) {
        console.error('关闭视频失败:', error);
      }
    }

    // 使用 store 移除摄像头
    const success = cameraStore.removeCamera(id);
    if (success) {
      console.log(`摄像头已移除`);
      // 同步设备树
      await syncDeviceTree();
    }
  }
};

// 获取可添加的设备（排除已在监控列表中的设备）
const getAvailableDevices = (devices: Camera[]) => {
  return cameraStore.getAvailableCameras(devices);
};

//获取区域中的摄像头
const areaWithcamera = () =>{
  const result: DeviceArea[] = [];
  const flatten = (areas: DeviceArea[], level: number = 0) => {
    areas.forEach(area => {
      result.push(
        area
      );
      // 递归处理子区域
      if (area.children) {
        flatten(area.children, level + 1);
      }
    }); 
  };
  // 从根区域开始处理
  flatten(deviceTreeAreas.value);

  function buildFullPaths(devices: DeviceArea[]) {
    const map = new Map<number, DeviceArea>()   // id -> 节点
    const pathCache = new Map<number, string>() // id -> 完整路径

    devices.forEach(d => map.set(d.id, d))

    function getPath(id: number): string {
      if (pathCache.has(id)) {
        return pathCache.get(id)!
      }

      let node = map.get(id)
      if (!node) return ''

      let parts: string[] = []
      while (node) {
        parts.unshift(node.groupName)
        if (!node.parentGroupId) break
        node = map.get(node.parentGroupId)
      }

      const fullPath = parts.join('-')
      pathCache.set(id, fullPath)
      return fullPath
    }

    return devices.map(d => ({
      ...d,
      fullPath: getPath(d.id)
    }))
  }

  return buildFullPaths(result);
}

//获取筛选后的区域摄像头
const filterCamera = () =>{
  const res = areaWithcamera()
  return searchWord.value ? res.filter(area => area.groupName.includes(searchWord.value)) : res
}


// 从设备选择器添加摄像头
const addDeviceFromSelector = async (cameraId: number) => {
  try {
    const res = await getCameraDetail({id:cameraId})
    const getCameraData = (i:any):Camera=>{
      return {
        id:i.id,
        name:i.cameraName,
        sn:i.cameraSn,
        type: i.cameraType,
        temperature: i.temperature,
        humidity: i.humidity,
        time: i.time,
        status : i.isLive === '1' ? 'online' : 'offline',
        alert: false,
        alertMessage: undefined
      }
    }

    const camera = getCameraData(res)

    console.log(`从设备选择器添加摄像头: ${camera.name}`);

    // 使用 store 添加摄像头
    const success = cameraStore.addCamera(camera);
    if (!success) {
      console.log(`摄像头 ${camera.name} 添加失败或已存在`);
      return;
    }

    // 同步设备树
    await syncDeviceTree();

    // 关闭模态框
    showDeviceSelectorModal.value = false;

    // 开始播放新添加的摄像头
    await nextTick(); // 等待DOM更新
    await playVideo(camera.sn, true); // 标记为手动播放
    console.log(`摄像头 ${camera.name} 已添加到监控并开始播放`);
  } catch (error) {
    console.error('添加摄像头到监控失败:', error);
  }
};
//#endregion

//#region 节点管理方法
// 获取可选择的父节点列表（用于添加节点时选择父节点）
const getSelectableParentNodes = () => {
  const result: Array<{ id: number; name: string; level: number }> = [];
  const flatten = (areas: DeviceArea[], level: number = 0) => {
    areas.forEach(area => {
      result.push({
        id: area.id,
        name: area.groupName,
        level
      });

      // 递归处理子区域
      if (area.children) {
        flatten(area.children, level + 1);
      }
    }); 
  };

  // 从根区域开始处理
  flatten(deviceTreeAreas.value);
  return result;
};

// 加载摄像头树数据
const loadCameraTree = async () => {
  try {
    console.log('🌲 开始加载摄像头树数据...');
    const response = await getCameraTree();
    console.log('🌲 API响应:', response);
    if (response) {
      // 处理API返回的数据，确保类型匹配
      console.log('开始筛选数据')
      const processedData: DeviceArea[] = response.map((area: any) => ({
        id: area.id,
        groupName: area.groupName,
        cameras: area.cameras || [],
        parentId: area.parentId || undefined, // 将null或空字符串转换为undefined
        nodeType: "folder",
        createTime: area.createTime,
        updateTime: area.updateTime,
        children: area.children
      }));

      deviceTreeAreas.value = processedData;
      // console.log(deviceTreeAreas,'===deviceTreeAreas======')
      console.log('🌲 摄像头树数据加载成功:', processedData);
    }
    else {
      console.error('❌ 加载摄像头树数据失败:', response);
    }
  } catch (error) {
    console.error('❌ 加载摄像头树数据失败:', error);
  }
};

// 添加节点
const addNode = async () => {
  if (!newNode.value.name || !newNode.value.type) {
    alert('请填写完整的节点信息');
    return;
  }

  try {
    // 添加文件夹节点（新区域）
    const folderName = newNode.value.name.trim();

    // 调用API添加文件夹节点
    const response = await addNodeApi({
      groupName: newNode.value.name,
      areaCode: newNode.value.areaCode,
      type: newNode.value.type,
      longitude: newNode.value.longitude,
      latitude: newNode.value.latitude,
      address: newNode.value.address,
      groupDescription: newNode.value.groupDescription,
      parentGroupId: newNode.value.parentId || undefined
    });

    if (response) {
      // 重新加载摄像头树数据
      await loadCameraTree();

      // 自动展开新添加的节点
      if (response.data && typeof response.data === 'object' && 'id' in response.data) {
        expandedNodes.value.add(response.data.id as string);
      }
      if (newNode.value.parentId) {
        expandedNodes.value.add(newNode.value.parentId);
      }

      alert(`区域 ${folderName} 已添加成功`);
    } else {
      alert(response || '添加文件夹失败');
      return;
    }

    // 重置表单
    newNode.value = {
      name: '',
      areaCode:'',
      type: '',
      longitude:'',
      latitude:'',
      address:'',
      groupDescription:'',
      sn: '',
      parentId: ''
    };

    showAddNodeModal.value = false;
    console.log('节点添加成功');
  } catch (error) {
    console.error('添加节点失败:', error);
    alert('添加节点失败，请重试');
  }
};

//添加摄像头
const handleAddCamera = (selectId:number)=>{
  showAddCameraModal.value = true
  parentId.value = selectId
}
const parentId = ref<number>()
const addCamera = async () => {
  if (!newCamera.value.sn) {
    alert('请填写完整的设备信息');
    return;
  }

  // 检查SN是否已存在（在所有区域中）
  const existingDevice = deviceTreeAreas.value.some(area =>
    area.cameras.some(device => device.sn === newCamera.value.sn)
  ); if (existingDevice) {
    alert('该设备SN已存在');
    return;
  }

  // 调用API添加设备节点
  const response = await addCameraApi({
    username: newCamera.value.username,
    password: newCamera.value.password,
    cameraName: newCamera.value.name,
    cameraType: newCamera.value.type,
    cameraSn: newCamera.value.sn,
    cameraGroupId: parentId.value,
    isLive:'0'
  });

  if (response) {
    // 重新加载摄像头树数据
    await loadCameraTree();
    alert(`设备 ${newCamera.value.name} 已添加成功`);
  } else {
    alert('添加设备失败');
    return;
  }
}

// 验证设备树数据完整性
const validateDeviceTreeData = () => {
  deviceTreeAreas.value.forEach((area, _index) => {
    if (!area.cameras) {
      console.warn(`修复区域 ${area.groupName} 的cameras属性`);
      area.cameras = [];
    }
  });
};

// 监听设备树数据变化
watch(deviceTreeAreas, (_newAreas) => {
  console.log('设备树数据发生变化，验证数据完整性');
  validateDeviceTreeData();
}, { deep: true });

// 删除文件夹
const deleteFolderFromTree = async (area: DeviceArea) => {
  try {
    // 确认删除
    if (!confirm(`确定要删除文件夹 "${area.groupName}" 吗？此操作将删除该文件夹及其所有子项。`)) {
      return;
    }

    console.log(`删除文件夹: ${area.groupName}`);

    // 调用API删除文件夹节点
    const response = await deleteNodeApi({
      id: area.id
    });

    if (true) {
      // 重新加载摄像头树数据
      await loadCameraTree();
      // 从展开节点中移除
      expandedNodes.value.delete(area.id.toString());

      console.log(`文件夹 ${area.groupName} 已删除成功`);
    } else {
      alert(response.message || '删除文件夹失败');
    }
  } catch (error) {
    console.error('删除文件夹失败:', error);
    alert('删除文件夹失败，请重试');
  }
};

// 删除设备
const deleteDeviceFromTree = async (device: Camera) => {
  try {
    // 确认删除
    if (!confirm(`确定要删除设备 "${device.name}" 吗？`)) {
      return;
    }

    console.log(`删除设备: ${device.name ,device.id}`);

    // 如果设备正在监控中，先从监控列表中移除
    const monitoringCamera = cameraStore.getCameraBySn(device.sn);
    if (monitoringCamera) {
      // 如果摄像头正在播放，先关闭视频
      if (monitoringCamera.status === 'online') {
        try {
          await closeVideo(monitoringCamera.sn);
        } catch (error) {
          console.error('关闭视频失败:', error);
        }
      }

      // 从监控列表中移除
      cameraStore.removeCameraBySn(device.sn);
      console.log(`设备 ${device.name} 已从监控列表中移除`);
    }

    // 调用API删除设备节点
    const response = await deleteCameraApi({
      id: device.id,
    });

    if (true) {
      // 重新加载摄像头树数据
      await loadCameraTree();

      // 如果是选中的设备，清除选中状态
      if (selectedDevice.value?.sn === device.sn) {
        selectedDevice.value = null;
      }

      console.log(`设备 ${device.name} 已删除成功`);
    } else {
      alert(response.message || '删除设备失败');
    }
  } catch (error) {
    console.error('删除设备失败:', error);
    alert('删除设备失败，请重试');
  }
};

//#endregion

//#region 组件生命周期

const wsClient = new WSClient();


// 在组件挂载时的调试信息
onMounted(async () => {
  console.log('🎥 Jiankong组件已挂载');
  console.log('📊 Store中的摄像头数据:', cameraStore.cameras);
  console.log('🔢 当前视图模式:', cameraStore.currentView);
  console.log('📈 摄像头统计:', {
    total: cameraStore.cameraCount,
    online: cameraStore.onlineCameraCount,
    offline: cameraStore.offlineCameraCount
  });


  if(!wsClient.isOpen()){
    console.log('创建websorcket连接')
    wsClient.connect
  }

  // 初始化数据
  await loadCameraTree();

  // 验证设备树数据完整性
  validateDeviceTreeData();

  // 同步设备树
  await syncDeviceTree();

  // 启动WebSocket连接，开始接收实时传感器数据
  // try {
  //   await cameraWebSocket.connect();
  //   console.log('🌐 WebSocket服务启动成功，开始接收实时传感器数据');
  // } catch (error) {
  //   console.error('❌ WebSocket服务启动失败:', error);
  // }

  // 延迟一点时间确保页面完全渲染
  setTimeout(async () => {
    await autoPlayAllCameras();
  }, 1000);
  
});

// 组件卸载时清理资源
onUnmounted(() => {
  // 断开WebSocket连接
  // if(route.path !== "/dashboard"){
  //   console.log('🌐 WebSocket服务已断开');
  //   wsClient.disconnect()
  // }

  // 清理所有播放器
  playersMap.forEach((sn) => {
    destroyFlv(sn);
  });

  // 清理所有定时器
  videoTimers.value.forEach(({ timer }) => {
    clearInterval(timer);
  });

  // 清理所有卡顿检测定时器
  freezeTimers.forEach((timer) => {
    clearTimeout(timer);
  });
  freezeTimers.clear();
  lastFrameTime.clear();
  errorProcessing.clear();
});
//#endregion


watch([searchWord], async () => {
  filterCamera()
}, { deep: true })

</script>

<style scoped>
.shadow-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

/* 响应式网格调整 */
@media (max-width: 640px) {
  .grid {
    gap: 0.75rem;
  }
}
</style>
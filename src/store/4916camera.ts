
import { defineStore } from 'pinia'

// 定义摄像头接口
interface Camera {
  cameraName?: string;
  id: number;
  name: string;
  sn: string;
  type: string;
  status: 'online' | 'offline' | 'alarm';
  temperature?: string;
  humidity?: string;
  voltage?: string;
  current?: string;
  time: string;
  alert: boolean;
  alertMessage?: string;
  videoUrl?: string; // 视频流URL
}

// 定义 store 状态接口
interface CameraState {
  cameras: Camera[];
  currentView: number; // 当前视图模式：4、9、16
  maxCameras: number; // 当前最大摄像头数量
}

export const use4916CameraStore = defineStore('4916camera', {
  state: (): CameraState => ({
    // 右侧监控区域的摄像头数据 - 初始默认2个
    cameras: [
    ],
    currentView: 4,
    maxCameras: 4
  }),

  getters: {
    // 当前摄像头数量
    cameraCount: (state): number => state.cameras.length,

    // 在线摄像头数量
    onlineCameraCount: (state): number => 
      state.cameras.filter(camera => camera.status === 'online').length,

    // 离线摄像头数量
    offlineCameraCount: (state): number => 
      state.cameras.filter(camera => camera.status === 'offline').length,
    // 是否还能添加更多摄像头（现在总是可以添加，只是在UI上限制显示）
    canAddMore: (): boolean => true,

    // 当前视图是否还能显示更多摄像头
    canShowMore: (state): boolean => state.cameras.length < state.currentView,

    // 获取有警报的摄像头
    alertCameras: (state): Camera[] => 
      state.cameras.filter(camera => camera.alert),

    // 检查摄像头是否存在
    isCameraExists: (state) => (sn: string): boolean => 
      state.cameras.some(camera => camera.sn === sn),

    // 根据SN获取摄像头
    getCameraBySn: (state) => (sn: string): Camera | undefined => 
      state.cameras.find(camera => camera.sn === sn),

    // 获取当前视图应该显示的摄像头列表
    //////////////////////////////////////
    visibleCameras: (state): Camera[] => 
      state.cameras.slice(0, state.currentView)
  },

  actions: {
    // 添加摄像头
    addCamera(camera: Camera | Omit<Camera, 'id'>) {
      camera.status = "online"
      // 检查是否已存在相同SN的摄像头
      if (this.isCameraExists(camera.sn)) {
        console.warn(`摄像头 ${camera.sn} 已存在`);
        return false;
      }

      // 生成新的ID（如果传入的对象没有id或需要重新生成）
      const newId = this.cameras.length > 0 
        ? Math.max(...this.cameras.map(c => c.id)) + 1 
        : 1;

      // 初始化传感器数据（如果没有提供的话）
      const newCamera: Camera = {
        id: newId,
        temperature: '25.0°C',
        humidity: '60.0%',
        voltage: '12.0',
        current: '1.50',
        ...camera,
        time: new Date().toLocaleTimeString()
      };

      this.cameras.push(newCamera);
      // console.log(`已添加摄像头: ${newCamera.name} (总数: ${this.cameras.length}, 当前视图显示: ${Math.min(this.cameras.length, this.currentView)})`);
      return true;
    },

    // 删除摄像头
    removeCamera(cameraId: number) {
      const index = this.cameras.findIndex(camera => camera.id === cameraId);
      if (index !== -1) {
        const removedCamera = this.cameras.splice(index, 1)[0];
        console.log(`已删除摄像头: ${removedCamera.name}`);
        return true;
      }
      return false;
    },

    // 根据SN删除摄像头
    removeCameraBySn(sn: string) {
      const index = this.cameras.findIndex(camera => camera.sn === sn);
      if (index !== -1) {
        const removedCamera = this.cameras.splice(index, 1)[0];
        console.log(`已删除摄像头: ${removedCamera.name}`);
        return true;
      }
      return false;
    },

    // 更新摄像头状态
    updateCameraStatus(cameraId: number, status: 'online' | 'offline') {
      const camera = this.cameras.find(c => c.id === cameraId);
      if (camera) {
        // camera.status = status;
        camera.time = new Date().toLocaleTimeString();
        console.log(`摄像头 ${camera.name} 状态已更新为: ${status}`);
        return true;
      }
      return false;
    },

    // 根据SN更新摄像头状态
    updateCameraStatusBySn(sn: string, status: 'online' | 'offline') {
      const camera = this.getCameraBySn(sn);
      if (camera) {
        camera.status = status;
        camera.time = new Date().toLocaleTimeString();
        console.log(`摄像头 ${camera.name} 状态已更新为: ${status}`);
        return true;
      }
      return false;
    },

    // 根据SN更新摄像头传感器数据
    updateCameraSensorData(sn: string, sensorData: { temperature?: string; humidity?: string; voltage?: string; current?: string }) {
      const camera = this.getCameraBySn(sn);
      if (camera) {
        if (sensorData.temperature !== undefined) camera.temperature = sensorData.temperature;
        if (sensorData.humidity !== undefined) camera.humidity = sensorData.humidity;
        if (sensorData.voltage !== undefined) camera.voltage = sensorData.voltage;
        if (sensorData.current !== undefined) camera.current = sensorData.current;
        camera.time = new Date().toLocaleTimeString();
        return true;
      }
      return false;
    },

    // 更新摄像头视频URL
    updateCameraVideoUrl(sn: string, videoUrl: string) {
      const camera = this.cameras.find(c => c.sn === sn);
      if (camera) {
        camera.videoUrl = videoUrl;
        console.log(`摄像头 ${camera.name} 视频URL已更新: ${videoUrl}`);
        return true;
      }
      return false;
    },

    // 获取摄像头视频URL，如果没有则调用API获取
    async fetchCameraVideoUrl(sn: string) {
      const camera = this.getCameraBySn(sn);
      if (!camera) {
        console.error(`未找到SN为 ${sn} 的摄像头`);
        return null;
      }

      // 如果已经有视频URL，直接返回
      if (camera.videoUrl) {
        return camera.videoUrl;
      }

      // 调用API获取视频URL
      try {
        const { inviteBySn } = await import('../api/video/video');
        const response = await inviteBySn(sn);
        
        if ((response as any)?.httpUrl) {
          camera.videoUrl = (response as any).httpUrl;
          console.log(`摄像头 ${camera.name} 视频URL获取成功: ${(response  as any).httpUrl}`);
          return (response as any).httpUrl;
        } else {
          console.warn(`摄像头 ${camera.name} 未获取到视频URL`);
          return null;
        }
      } catch (error) {
        console.error(`获取摄像头 ${camera.name} 视频URL失败:`, error);
        return null;
      }
    },

    // 批量更新摄像头状态
    batchUpdateCameraStatus(updates: { id: number; status: 'online' | 'offline' }[]) {
      let updatedCount = 0;
      updates.forEach(update => {
        if (this.updateCameraStatus(update.id, update.status)) {
          updatedCount++;
        }
      });
      console.log(`批量更新完成，共更新了 ${updatedCount} 个摄像头状态`);
      return updatedCount;
    },

    // 切换视图模式
    changeView(viewMode: number) {
      if ([4, 9, 16].includes(viewMode)) {
        this.currentView = viewMode;
        this.maxCameras = viewMode;
        
        // 不删除摄像头，只是切换视图模式
        // UI层面会根据currentView来限制显示的摄像头数量
        console.log(`已切换到${viewMode}路视图，当前共有${this.cameras.length}个摄像头`);
        return true;
      }
      return false;
    },

    // 更新摄像头信息
    updateCamera(cameraId: number, updates: Partial<Camera>) {
      const camera = this.cameras.find(c => c.id === cameraId);
      if (camera) {
        Object.assign(camera, updates);
        camera.time = new Date().toLocaleTimeString();
        console.log(`摄像头 ${camera.name} 信息已更新`);
        return true;
      }
      return false;
    },

    // 设置摄像头警报
    setCameraAlert(cameraId: number, alert: boolean, message?: string) {
      const camera = this.cameras.find(c => c.id === cameraId);
      if (camera) {
        camera.alert = alert;
        camera.alertMessage = message || '';
        camera.time = new Date().toLocaleTimeString();
        console.log(`摄像头 ${camera.name} 警报状态已设置为: ${alert}`);
        return true;
      }
      return false;
    },

    // 清空所有摄像头
    clearAllCameras() {
      this.cameras = [];
      console.log('已清空所有摄像头');
    },

    // 重新排列摄像头（用于拖拽排序等）
    reorderCameras(newOrder: Camera[]) {
      if (newOrder.length === this.cameras.length) {
        this.cameras = [...newOrder];
        console.log('摄像头顺序已重新排列');
        return true;
      }
      return false;
    },

    // 获取可添加的摄像头（排除已在监控列表中的摄像头）
    getAvailableCameras(allCameras: Camera[]) {
      const currentids= this.cameras.map(c => c.id);
      return allCameras.filter(camera => !currentids.includes(camera.id));
    },
  },

  persist: {
    key: '4916camera-store',
    storage: localStorage
  }
})

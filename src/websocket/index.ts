// WebSocket 服务统一导出

// 导出类型
export type {
  WebSocketMessage,
  CameraSensorData,
  EnvironmentData,
  AlarmData,
  ConnectionStatus,
  WebSocketConfig
} from './types'

// 导出服务类
export { AlarmWebSocketService } from './alarm'
export { DashboardWebSocketService } from './dashboard'
export { CameraWebSocketService } from './camera'
export { EnvironmentWebSocketService } from './environment'

// 导出全局实例
export { alarmWebSocket } from './alarm'
export { dashboardWebSocket } from './dashboard'
export { cameraWebSocket } from './camera'
export { environmentWebSocket } from './environment'

// // 向后兼容的导出
export { dashboardWebSocket as websocket } from './dashboard'
export { cameraWebSocket as websocketService } from './camera'
export { environmentWebSocket as environmentWebSocketService } from './environment' 


import { WSClient } from './xfWebsocket';

// 导出一个单例，也可以在不同组件中 new 一个实例
const wsClient = new WSClient();

export default wsClient;
export { WSClient };

///
// 可根据需要扩展事件类型
export type WSMessage = any;

export type WSState = 'CLOSED' | 'CONNECTING' | 'OPEN' | 'CLOSING';

export type EventHandler = (payload?: any) => void;



// WebSocket 通用类型定义
export interface WebSocketMessage {
  type: string
  data?: any
  timestamp: number
}

// 摄像头传感器数据接口
export interface CameraSensorData {
  sn: string
  temperature: string
  humidity: string
  voltage: string
  current: string
  timestamp: number
}

// 环境数据接口 (与API类型兼容)
export interface EnvironmentData {
  temperature: {
    current: number
    average: number
    min: number
    max: number
    state: string
  } | {
    current: number
    unit: string
    status: string
    trend: string
  }
  humidity: {
    current: number
    average: number
    min: number
    max: number
    state: string
  } | {
    current: number
    unit: string
    status: string
    trend: string
  }
  current: {
    current: number
    average: number
    min: number
    max: number
    state: string
  } | {
    current: number
    unit: string
    status: string
    trend: string
  }
}

// 报警数据接口
export interface AlarmData {
  id: string
  type: string
  location: string
  ip: string
  time: string
  status: string
  handler?: {
    name: string
    avatar: string
  }
  handleInfo?: {
    handleTime: string
    handleNote: string
    handleResult?: string
  }
}

//数据接口
export interface wsMsg {
  cameraId?:number
  payload:Object
  timestamp:string
  topic:string
  type:string
}

// WebSocket 连接状态
export type ConnectionStatus = 'connecting' | 'connected' | 'closing' | 'disconnected' | 'unknown'

// WebSocket 配置接口
export interface WebSocketConfig {
  url: string
  maxReconnectAttempts?: number
  reconnectDelay?: number
  heartbeatInterval?: number
} 
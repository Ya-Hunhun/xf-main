import type { WebSocketMessage, CameraSensorData, ConnectionStatus, WebSocketConfig } from './types'
import { use4916CameraStore } from '../store/4916camera'

// 摄像头WebSocket服务
export class CameraWebSocketService {
  private ws: WebSocket | null = null
  private config: WebSocketConfig
  private reconnectAttempts = 0
  private isConnecting = false
  private cameraStore = use4916CameraStore()

  constructor(config: WebSocketConfig = { url: 'ws://192.168.123.89:9999/sip-ws-route/ws' }) {
    this.config = {
      maxReconnectAttempts: 5,
      reconnectDelay: 3000,
      ...config
    }
  }

  // 连接WebSocket
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
        resolve()
        return
      }

      this.isConnecting = true
      console.log(' 连接摄像头WebSocket:', this.config.url)

      try {
        this.ws = new WebSocket(this.config.url)

        this.ws.onopen = () => {
          console.log(' 摄像头WebSocket连接成功')
          this.isConnecting = false
          this.reconnectAttempts = 0
          
          // 请求开始接收摄像头传感器数据
          this.requestCameraSensorData()
          
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data)
        }

        this.ws.onclose = (event) => {
          console.log(' 摄像头WebSocket连接关闭:', event.code, event.reason)
          this.isConnecting = false
          this.ws = null
          
          // 自动重连
          if (this.reconnectAttempts < (this.config.maxReconnectAttempts || 5)) {
            this.scheduleReconnect()
          }
        }

        this.ws.onerror = (error) => {
          console.error(' 摄像头WebSocket连接错误:', error)
          this.isConnecting = false
          reject(error)
        }

      } catch (error) {
        console.error(' 创建摄像头WebSocket连接失败:', error)
        this.isConnecting = false
        reject(error)
      }
    })
  }

  // 处理接收到的消息
  private handleMessage(data: string) {
    try {
      const message: WebSocketMessage = JSON.parse(data)
      console.log(' 收到摄像头WebSocket消息:', message)

      switch (message.type) {
        case 'camera_sensor_data':
          this.handleCameraSensorData(message.data)
          break
        
        case 'heartbeat':
          // 心跳消息，无需处理
          break
          
        default:
          console.log(' 未处理的摄像头消息类型:', message.type)
      }
    } catch (error) {
      console.error(' 解析摄像头WebSocket消息失败:', error)
    }
  }

  // 处理摄像头传感器数据
  private handleCameraSensorData(sensorDataList: CameraSensorData[]) {
    if (!Array.isArray(sensorDataList)) {
      console.warn(' 摄像头传感器数据格式错误:', sensorDataList)
      return
    }

    console.log(' 更新摄像头传感器数据，数量:', sensorDataList.length)

    sensorDataList.forEach(sensorData => {
      const { sn, temperature, humidity, voltage, current } = sensorData
      
      // 更新store中的摄像头数据
      this.cameraStore.updateCameraSensorData(sn, {
        temperature,
        humidity,
        voltage,
        current
      })
    })
  }

  // 请求摄像头传感器数据
  private requestCameraSensorData() {
    const message = {
      type: 'get_camera_sensor_data',
      timestamp: Date.now()
    }
    
    this.send(JSON.stringify(message))
  }

  // 发送消息
  send(message: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(message)
      console.log(' 发送摄像头WebSocket消息:', message)
    } else {
      console.warn(' 摄像头WebSocket未连接，无法发送消息')
    }
  }

  // 安排重连
  private scheduleReconnect() {
    this.reconnectAttempts++
    const delay = (this.config.reconnectDelay || 3000) * Math.pow(2, this.reconnectAttempts - 1) // 指数退避
    
    console.log(` ${delay}ms后尝试第${this.reconnectAttempts}次重连摄像头WebSocket...`)
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error(' 摄像头WebSocket重连失败:', error)
      })
    }, delay)
  }

  // 断开连接
  disconnect() {
    if (this.ws) {
      this.ws.close(1000, '主动断开连接')
      this.ws = null
    }
    this.reconnectAttempts = this.config.maxReconnectAttempts || 5 // 阻止自动重连
  }

  // 获取连接状态
  get isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN
  }

  get connectionStatus(): ConnectionStatus {
    if (!this.ws) return 'disconnected'
    
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING: return 'connecting'
      case WebSocket.OPEN: return 'connected'
      case WebSocket.CLOSING: return 'closing'
      case WebSocket.CLOSED: return 'disconnected'
      default: return 'unknown'
    }
  }
}

// 创建全局摄像头WebSocket实例
export const cameraWebSocket = new CameraWebSocketService() 
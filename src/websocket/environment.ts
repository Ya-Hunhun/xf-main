import type { EnvironmentData, ConnectionStatus, WebSocketConfig } from './types'

// 环境WebSocket服务
export class EnvironmentWebSocketService {
  private ws: WebSocket | null = null
  private config: WebSocketConfig
  private reconnectAttempts = 0
  private isConnecting = false
  private messageHandlers: Array<(data: EnvironmentData) => void> = []

  constructor(config: WebSocketConfig = { url: 'ws://192.168.123.89:9999/sip-ws-route/ws' }) {
    this.config = {
      maxReconnectAttempts: 5,
      reconnectDelay: 1000,
      ...config
    }
  }

  // 添加消息处理器
  onEnvironmentData(handler: (data: EnvironmentData) => void) {
    this.messageHandlers.push(handler)
  }

  // 移除消息处理器
  removeEnvironmentDataHandler(handler: (data: EnvironmentData) => void) {
    const index = this.messageHandlers.indexOf(handler)
    if (index > -1) {
      this.messageHandlers.splice(index, 1)
    }
  }

  // 处理收到的环境数据消息
  private handleEnvironmentMessage(data: any) {
    if (data.type === 'environment_sensor_data' && data.data) {
      const environmentData: EnvironmentData = {
        temperature: data.data.temperature,
        humidity: data.data.humidity,
        current: data.data.current
      }

      console.log(' 收到环境传感器数据:', environmentData)
      
      // 通知所有处理器
      this.messageHandlers.forEach(handler => {
        try {
          handler(environmentData)
        } catch (error) {
          console.error('环境数据处理器错误:', error)
        }
      })
    }
  }

  // 连接WebSocket
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
      return Promise.resolve()
    }

    this.isConnecting = true
    
    return new Promise((resolve, reject) => {
      try {
        console.log(' 连接环境数据WebSocket:', this.config.url)
        this.ws = new WebSocket(this.config.url)

        this.ws.onopen = () => {
          console.log(' 环境数据WebSocket连接成功')
          this.reconnectAttempts = 0
          this.isConnecting = false
          
          // 请求环境传感器数据
          this.send({
            type: 'get_environment_sensor_data',
            timestamp: Date.now()
          })
          
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            this.handleEnvironmentMessage(data)
          } catch (error) {
            console.error('解析环境数据消息失败:', error)
          }
        }

        this.ws.onclose = (event) => {
          console.log(' 环境数据WebSocket连接关闭:', event.code, event.reason)
          this.isConnecting = false
          this.ws = null
          
          // 自动重连
          if (this.reconnectAttempts < (this.config.maxReconnectAttempts || 5)) {
            this.scheduleReconnect()
          }
        }

        this.ws.onerror = (error) => {
          console.error(' 环境数据WebSocket连接失败:', error)
          this.isConnecting = false
          reject(error)
        }

      } catch (error) {
        this.isConnecting = false
        reject(error)
      }
    })
  }

  // 安排重连
  private scheduleReconnect() {
    this.reconnectAttempts++
    const delay = (this.config.reconnectDelay || 1000) * Math.pow(2, this.reconnectAttempts - 1)
    
    console.log(` ${delay}ms后尝试重连环境数据WebSocket (${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`)
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('环境数据WebSocket重连失败:', error)
      })
    }, delay)
  }

  // 发送消息
  send(message: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
      console.log(' 发送环境数据请求:', message)
    } else {
      console.warn(' 环境数据WebSocket未连接，无法发送消息')
    }
  }

  // 断开连接
  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.messageHandlers = []
    this.reconnectAttempts = 0
    console.log(' 环境数据WebSocket已断开')
  }

  // 获取连接状态
  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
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

// 创建全局环境WebSocket实例
export const environmentWebSocket = new EnvironmentWebSocketService() 
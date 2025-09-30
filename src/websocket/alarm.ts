import type { WebSocketMessage, ConnectionStatus, WebSocketConfig } from './types'

// 报警WebSocket服务
export class AlarmWebSocketService {
  private ws: WebSocket | null = null
  private config: WebSocketConfig
  private reconnectAttempts = 0
  private isConnecting = false
  private heartbeatTimer: NodeJS.Timeout | null = null
  private messageHandlers: Array<(message: WebSocketMessage) => void> = []

  constructor(config: WebSocketConfig = { url: 'ws://192.168.123.89:9999/sip-ws-route/ws' }) {
    this.config = {
      maxReconnectAttempts: 5,
      reconnectDelay: 3000,
      heartbeatInterval: 30000,
      ...config
    }
  }

  // 添加消息处理器
  onMessage(handler: (message: WebSocketMessage) => void) {
    this.messageHandlers.push(handler)
  }

  // 移除消息处理器
  removeMessageHandler(handler: (message: WebSocketMessage) => void) {
    const index = this.messageHandlers.indexOf(handler)
    if (index > -1) {
      this.messageHandlers.splice(index, 1)
    }
  }

  // 连接WebSocket
  async connect(): Promise<void> {
    if (this.isConnecting || this.isConnected) {
      return Promise.resolve()
    }

    this.isConnecting = true

    return new Promise((resolve, reject) => {
      try {
        console.log(' 连接报警WebSocket:', this.config.url)
        this.ws = new WebSocket(this.config.url)

        this.ws.onopen = () => {
          console.log(' 报警WebSocket连接成功')
          this.isConnecting = false
          this.reconnectAttempts = 0
          this.startHeartbeat()
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data)
            this.handleMessage(message)
          } catch (error) {
            console.error('解析报警WebSocket消息失败:', error)
          }
        }

        this.ws.onclose = () => {
          console.log(' 报警WebSocket连接关闭')
          this.isConnecting = false
          this.ws = null
          this.stopHeartbeat()
          
          // 自动重连
          if (this.reconnectAttempts < (this.config.maxReconnectAttempts || 5)) {
            this.scheduleReconnect()
          }
        }

        this.ws.onerror = (error) => {
          console.error(' 报警WebSocket连接错误:', error)
          this.isConnecting = false
          reject(error)
        }

      } catch (error) {
        this.isConnecting = false
        reject(error)
      }
    })
  }

  // 处理消息
  private handleMessage(message: WebSocketMessage) {
    console.log(' 收到报警WebSocket消息:', message)
    
    // 通知所有处理器
    this.messageHandlers.forEach(handler => {
      try {
        handler(message)
      } catch (error) {
        console.error('报警消息处理器执行失败:', error)
      }
    })
  }

  // 开始心跳
  private startHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
    }

    this.heartbeatTimer = setInterval(() => {
      this.send({
        type: 'heartbeat',
        timestamp: Date.now()
      })
    }, this.config.heartbeatInterval || 30000)
  }

  // 停止心跳
  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  // 安排重连
  private scheduleReconnect() {
    this.reconnectAttempts++
    const delay = (this.config.reconnectDelay || 3000) * Math.pow(2, this.reconnectAttempts - 1)
    
    console.log(` ${delay}ms后尝试重连报警WebSocket (${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`)
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('报警WebSocket重连失败:', error)
      })
    }, delay)
  }

  // 发送消息
  send(message: WebSocketMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    } else {
      console.warn(' 报警WebSocket未连接，无法发送消息')
    }
  }

  // 断开连接
  disconnect() {
    console.warn(' 尝试断开报警WebSocket - 这通常不应该发生！')
    
    this.stopHeartbeat()
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.reconnectAttempts = this.config.maxReconnectAttempts || 5 // 阻止重连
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

// 创建全局报警WebSocket实例
export const alarmWebSocket = new AlarmWebSocketService() 
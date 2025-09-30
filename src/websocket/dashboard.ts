import type { ConnectionStatus, WebSocketConfig } from './types'

// Dashboard WebSocket服务
export class DashboardWebSocketService {
  private ws: WebSocket | null = null
  private config: WebSocketConfig
  private messageHandlers: Array<(data: any) => void> = []

  constructor(config: WebSocketConfig = { url: 'ws://192.168.123.89:9999/sip-ws-route/ws' }) {
    this.config = config
  }

  // 添加消息处理器
  onMessage(handler: (data: any) => void) {
    this.messageHandlers.push(handler)
  }

  // 移除消息处理器
  removeMessageHandler(handler: (data: any) => void) {
    const index = this.messageHandlers.indexOf(handler)
    if (index > -1) {
      this.messageHandlers.splice(index, 1)
    }
  }

  // 处理收到的消息
  private handleMessage(data: any) {
    this.messageHandlers.forEach(handler => {
      try {
        handler(data)
      } catch (error) {
        console.error('Dashboard消息处理器错误:', error)
      }
    })
  }

  // 连接WebSocket
  connect() {
    console.log(' 开始连接Dashboard WebSocket:', this.config.url)
    
    this.ws = new WebSocket(this.config.url)
    
    this.ws.onopen = () => {
      console.log(' Dashboard WebSocket连接成功')
    }
    
    this.ws.onmessage = (event) => {
      console.log('收到Dashboard WebSocket消息:', event.data)
      try {
        const data = JSON.parse(event.data)
        this.handleMessage(data)
      } catch (error) {
        console.error('解析Dashboard消息失败:', error)
      }
    }
    
    this.ws.onclose = () => {
      console.log(' Dashboard WebSocket连接关闭')
    }
    
    this.ws.onerror = (error) => {
      console.error(' Dashboard WebSocket连接失败:', error)
    }
  }

  // 发送消息
  send(message: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(message)
      console.log(' 发送Dashboard消息:', message)
    } else {
      console.warn(' Dashboard WebSocket未连接，无法发送消息')
    }
  }

  // 断开连接
  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.messageHandlers = []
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

// 创建全局Dashboard WebSocket实例
export const dashboardWebSocket = new DashboardWebSocketService() 
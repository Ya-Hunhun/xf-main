// 简单的WebSocket Mock系统
class SimpleWebSocketMock {
  private static instance: SimpleWebSocketMock | null = null
  private timers: Map<string, NodeJS.Timeout> = new Map()
  private connections: Set<WebSocket> = new Set()
  
  static getInstance(): SimpleWebSocketMock {
    if (!SimpleWebSocketMock.instance) {
      SimpleWebSocketMock.instance = new SimpleWebSocketMock()
    }
    return SimpleWebSocketMock.instance
  }

  // 启动Mock服务
  start() {
    console.log(' 启动简单WebSocket Mock服务')
    
    // 启动Dashboard数据推送
    this.startDashboardData()
    
    // 启动环境数据推送
    this.startEnvironmentData()
    
    // 启动报警数据推送
    this.startAlarmData()
  }

  // 停止Mock服务
  stop() {
    console.log(' 停止WebSocket Mock服务')
    this.timers.forEach(timer => clearInterval(timer))
    this.timers.clear()
  }

  // 注册WebSocket连接
  registerConnection(ws: WebSocket, url: string) {
    this.connections.add(ws)
    console.log(' 注册WebSocket连接:', url, '总连接数:', this.connections.size)
    
    // 确保WebSocket对象有_url属性
    ;(ws as any)._url = url
    
    // 连接关闭时移除
    const originalClose = ws.close.bind(ws)
    ws.close = (...args: any[]) => {
      this.connections.delete(ws)
      console.log(' 移除WebSocket连接:', url, '剩余连接数:', this.connections.size)
      return originalClose(...args)
    }
  }

  // 向指定URL的连接发送消息
  private sendToConnections(urlPattern: string, data: any) {
    let sentCount = 0
    this.connections.forEach(ws => {
      try {
        const mockWs = ws as any
        if (mockWs._url && mockWs._url.includes(urlPattern)) {
          if (ws.readyState === WebSocket.OPEN) {
            console.log(` 发送消息到 ${mockWs._url} (匹配 ${urlPattern})`)
            const event = new MessageEvent('message', {
              data: JSON.stringify(data)
            })
            if (ws.onmessage) {
              ws.onmessage(event)
              sentCount++
            }
          }
        }
      } catch (error) {
        console.error('发送WebSocket消息失败:', error)
      }
    })
    
    if (sentCount === 0) {
      console.warn(` 没有找到匹配 ${urlPattern} 的WebSocket连接`)
      console.log('当前连接:', Array.from(this.connections).map(ws => (ws as any)._url))
    } else {
      console.log(` 成功发送消息到 ${sentCount} 个匹配 ${urlPattern} 的连接`)
    }
  }

  // 启动Dashboard数据推送
  private startDashboardData() {
    const timer = setInterval(() => {
      const data = {
        type: 'dashboard_stats',
        stats: {
          onlineCameras: Math.floor(Math.random() * 8) + 44,
          todayAlarms: Math.floor(Math.random() * 8) + 8,
          onlineCamerasTrend: Math.floor(Math.random() * 11) - 5,
          todayAlarmsTrend: Math.floor(Math.random() * 11) - 5,
          offlineCameras: Math.floor(Math.random() * 6) + 2,
          processedAlarms: Math.floor(Math.random() * 5) + 3,
          detectionDevices: Math.floor(Math.random() * 6) + 74,
          detectionDevicesTrend: Math.floor(Math.random() * 7) - 3,
          deviceUptime: (99.0 + Math.random() * 0.9).toFixed(1),
          aiAnalysisCount: Math.floor(Math.random() * 100) + 1200,
          aiAnalysisTrend: Math.floor(Math.random() * 201) - 100,
          aiAccuracy: (97.5 + Math.random() * 1.5).toFixed(1)
        },
        timestamp: Date.now()
      }
      
      console.log(' 发送Dashboard数据:', data.stats)
      this.sendToConnections('dashboard-ws', data)
    }, 5000) // 5秒推送一次
    
    this.timers.set('dashboard', timer)
  }

  // 启动环境数据推送
  private startEnvironmentData() {
    const timer = setInterval(() => {
      const baseTemp = 25
      const baseHum = 50
      const baseCur = 16
      
      const temperature = +(baseTemp + (Math.random() - 0.5) * 6).toFixed(1)
      const humidity = Math.max(0, Math.min(100, Math.round(baseHum + (Math.random() - 0.5) * 20)))
      const current = +(baseCur + (Math.random() - 0.5) * 8).toFixed(1)

      const data = {
        type: 'environment_sensor_data',
        data: {
          temperature: {
            current: temperature,
            average: +(baseTemp + (Math.random() - 0.5) * 2).toFixed(1),
            min: +(baseTemp - 5 + Math.random() * 2).toFixed(1),
            max: +(baseTemp + 5 + Math.random() * 2).toFixed(1),
            state: temperature < 18 ? '偏低' : temperature > 30 ? '偏高' : '正常'
          },
          humidity: {
            current: humidity,
            average: Math.round(baseHum + (Math.random() - 0.5) * 10),
            min: Math.round(baseHum - 15 + Math.random() * 5),
            max: Math.round(baseHum + 15 + Math.random() * 5),
            state: humidity < 40 ? '偏低' : humidity > 60 ? '偏高' : '正常'
          },
          current: {
            current: current,
            average: +(baseCur + (Math.random() - 0.5) * 3).toFixed(1),
            min: +(baseCur - 6 + Math.random() * 2).toFixed(1),
            max: +(baseCur + 6 + Math.random() * 2).toFixed(1),
            state: current < 12 ? '偏低' : current > 20 ? '偏高' : '正常'
          }
        },
        timestamp: Date.now()
      }
      
      console.log(' 发送环境数据:', data.data)
      this.sendToConnections('env-ws', data)
    }, 5000) // 5秒推送一次
    
    this.timers.set('environment', timer)
  }

  // 启动报警数据推送
  private startAlarmData() {
    const timer = setInterval(() => {
      // 30%概率发送新报警
      if (Math.random() < 0.3) {
        const alarmTypes = ['人员闯入', '电流异常', '烟雾检测', '设备离线', '温湿度异常']
        const locations = ['仓库区域A', '仓库区域B', '生产车间A', '生产车间B', '生产车间C', '办公区域A', '办公区域B']
        const ipRanges = ['192.168.1.', '192.168.2.', '10.0.0.']
        
        const generateAlarmId = () => {
          const now = new Date()
          const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
          const randomNum = Math.floor(Math.random() * 999) + 1
          return `#AL-${dateStr}-${randomNum.toString().padStart(3, '0')}`
        }
        
        const generateRandomIP = () => {
          const range = ipRanges[Math.floor(Math.random() * ipRanges.length)]
          const lastOctet = Math.floor(Math.random() * 254) + 1
          return `${range}${lastOctet}`
        }
        
        const generateRecentTime = () => {
          const now = new Date()
          const randomMinutes = Math.floor(Math.random() * 60)
          const alarmTime = new Date(now.getTime() - randomMinutes * 60 * 1000)
          return alarmTime.toISOString().slice(0, 19).replace('T', ' ')
        }

        const newAlarm = {
          id: generateAlarmId(),
          type: alarmTypes[Math.floor(Math.random() * alarmTypes.length)],
          location: locations[Math.floor(Math.random() * locations.length)],
          ip: generateRandomIP(),
          time: generateRecentTime(),
          status: '未处理'
        }

        const data = {
          type: 'new_alarm',
          data: newAlarm,
          timestamp: Date.now()
        }
        
        console.log(' 发送新报警:', newAlarm)
        this.sendToConnections('alarm-ws', data)
      }
    }, 10000) // 10秒检查一次
    
    this.timers.set('alarm', timer)
  }
}

// 创建WebSocket Mock类
export class MockWebSocket {
  private _readyState: number = WebSocket.CONNECTING
  private _url: string
  private eventListeners: Map<string, Function[]> = new Map()
  
  // WebSocket 状态常量
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3

  // 事件处理器属性
  onopen: ((event: Event) => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onclose: ((event: CloseEvent) => void) | null = null
  onerror: ((event: Event) => void) | null = null

  constructor(url: string) {
    this._url = url
    console.log(' 创建MockWebSocket连接:', url)
    
    // 注册到Mock服务
    const mockService = SimpleWebSocketMock.getInstance()
    mockService.registerConnection(this as any, url)
    
    // 模拟连接过程
    setTimeout(() => {
      this._readyState = WebSocket.OPEN
      console.log(' MockWebSocket连接成功:', url)
      this.emit('open', new Event('open'))
    }, 100 + Math.random() * 200)
  }

  // 发送消息
  send(data: string): void {
    if (this._readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not open')
    }
    console.log(' 发送WebSocket消息:', data)
  }

  // 关闭连接
  close(code?: number, reason?: string): void {
    console.log(' 关闭WebSocket连接:', this._url)
    this._readyState = WebSocket.CLOSING
    
    setTimeout(() => {
      this._readyState = WebSocket.CLOSED
      this.emit('close', new CloseEvent('close', {
        code: code || 1000,
        reason: reason || '正常关闭'
      }))
    }, 100)
  }

  // 添加事件监听器
  addEventListener(type: string, listener: Function): void {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, [])
    }
    this.eventListeners.get(type)!.push(listener)
  }

  // 移除事件监听器
  removeEventListener(type: string, listener: Function): void {
    if (this.eventListeners.has(type)) {
      const listeners = this.eventListeners.get(type)!
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  // 触发事件
  private emit(type: string, event: Event): void {
    // 触发addEventListener添加的监听器
    if (this.eventListeners.has(type)) {
      this.eventListeners.get(type)!.forEach(listener => {
        try {
          listener(event)
        } catch (error) {
          console.error('事件监听器错误:', error)
        }
      })
    }

    // 触发on*属性监听器
    const handlerName = `on${type}` as keyof this
    const handler = this[handlerName] as Function
    if (typeof handler === 'function') {
      try {
        handler(event)
      } catch (error) {
        console.error('事件处理器错误:', error)
      }
    }
  }

  // 获取连接状态
  get readyState(): number {
    return this._readyState
  }

  // 获取URL
  get url(): string {
    return this._url
  }
}

// WebSocket Mock管理器
class WebSocketMockManager {
  private originalWebSocket: typeof WebSocket | null = null
  private isEnabled = false
  private mockService = SimpleWebSocketMock.getInstance()

  constructor() {
    if (typeof window !== 'undefined' && window.WebSocket) {
      this.originalWebSocket = window.WebSocket
    }
  }

  // 启用Mock
  enable() {
    if (this.isEnabled || typeof window === 'undefined') return
    
    console.log(' 启用WebSocket Mock')
    ;(window as any).WebSocket = MockWebSocket
    
    // 添加WebSocket常量
    ;(window as any).WebSocket.CONNECTING = MockWebSocket.CONNECTING
    ;(window as any).WebSocket.OPEN = MockWebSocket.OPEN
    ;(window as any).WebSocket.CLOSING = MockWebSocket.CLOSING
    ;(window as any).WebSocket.CLOSED = MockWebSocket.CLOSED
    
    this.isEnabled = true
    
    // 启动Mock服务
    this.mockService.start()
  }

  // 禁用Mock
  disable() {
    if (!this.isEnabled || typeof window === 'undefined' || !this.originalWebSocket) return
    
    console.log(' 禁用WebSocket Mock')
    window.WebSocket = this.originalWebSocket
    this.isEnabled = false
    
    // 停止Mock服务
    this.mockService.stop()
  }

  get enabled() {
    return this.isEnabled
  }
}

// 创建全局管理器
let mockManager: WebSocketMockManager | null = null

if (typeof window !== 'undefined') {
  mockManager = new WebSocketMockManager()
}

// 导出函数
export function enableMockWebSocket() {
  if (mockManager) {
    mockManager.enable()
  }
}

export function disableMockWebSocket() {
  if (mockManager) {
    mockManager.disable()
  }
}

export function isMockWebSocketEnabled() {
  return mockManager ? mockManager.enabled : false
} 
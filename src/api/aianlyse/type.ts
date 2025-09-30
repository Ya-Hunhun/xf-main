// AI分析相关类型定义

// 检测记录接口
export interface DetectionRecord {
  id: number
  name: string
  employeeId?: string
  avatar: string
  isAuthorized: boolean
  time: string
  location: string
  timestamp: number
}

// 统计数据接口
export interface AIStats {
  authorized: number
  unauthorized: number
  total: number
}

// 图表数据接口
export interface ChartData {
  labels: string[]
  data: number[]
} 
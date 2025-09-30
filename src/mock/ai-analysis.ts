import { MockMethod } from 'vite-plugin-mock'
import type { DetectionRecord, AIStats, ChartData } from '../api/aianlyse/type'

// 生成模拟人员检测记录
const generateDetectionRecords = (timeRange: string): DetectionRecord[] => {
  const records: DetectionRecord[] = []
  const count = timeRange === 'today' ? 8 : timeRange === 'week' ? 25 : timeRange === 'month' ? 100 : 365
  
  const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '未知人员', '陌生访客', '外来人员']
  const locations = ['办公区域A', '仓库区域B', '生产车间C', '入口大厅', '停车场', '会议室', '食堂', '宿舍区']
  
  for (let i = 0; i < count; i++) {
    const isAuthorized = Math.random() > 0.2 // 80%概率为授权人员
    const name = isAuthorized ? names[Math.floor(Math.random() * 8)] : names[8 + Math.floor(Math.random() * 3)]
    const timestamp = Date.now() - Math.random() * 24 * 60 * 60 * 1000 * (timeRange === 'today' ? 1 : timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365)
    
    records.push({
      id: i + 1,
      name,
      employeeId: isAuthorized ? `员工ID: ${10001 + Math.floor(Math.random() * 1000)}` : undefined,
      avatar: `https://picsum.photos/id/${1000 + Math.floor(Math.random() * 100)}/60/60`,
      isAuthorized,
      time: new Date(timestamp).toLocaleTimeString('zh-CN', { hour12: false }),
      location: locations[Math.floor(Math.random() * locations.length)],
      timestamp
    })
  }
  
  return records.sort((a, b) => b.timestamp - a.timestamp) // 按时间倒序
}

// 生成统计数据
const generateStats = (timeRange: string): AIStats => {
  const multiplier = timeRange === 'today' ? 1 : timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365
  const base = {
    authorized: Math.floor(45 * multiplier + Math.random() * 10),
    unauthorized: Math.floor(3 * multiplier + Math.random() * 5),
    total: 0
  }
  base.total = base.authorized + base.unauthorized
  return base
}

// 生成图表数据
const generateChartData = (timeRange: string): ChartData => {
  const labels = ['人员识别', '行为分析', '异常检测', '事件预警', '设备状态']
  let data: number[] = []

  switch (timeRange) {
    case 'today':
      data = [125, 86, 32, 42, 22]
      break
    case 'week':
      data = [892, 645, 234, 312, 156]
      break
    case 'month':
      data = [3245, 2567, 987, 1234, 678]
      break
    case 'year':
      data = [38940, 30804, 11844, 14808, 8136]
      break
    default:
      data = [125, 86, 32, 42, 22]
  }

  return { labels, data }
}

export default [
  // 获取检测记录
  {
    url: '/api/ai-analysis/detection-records',
    method: 'get',
    response: ({ query }: any) => {
      const timeRange = query.timeRange || 'today'
      const records = generateDetectionRecords(timeRange)
      
      console.log(' Mock: 获取AI检测记录', { timeRange, count: records.length })
      
      return {
        code: 200,
        message: 'success',
        data: records
      }
    }
  },
  
  // 获取统计数据
  {
    url: '/api/ai-analysis/stats',
    method: 'get',
    response: ({ query }: any) => {
      const timeRange = query.timeRange || 'today'
      const stats = generateStats(timeRange)
      
      console.log(' Mock: 获取AI统计数据', { timeRange, stats })
      
      return {
        code: 200,
        message: 'success',
        data: stats
      }
    }
  },
  
  // 获取图表数据
  {
    url: '/api/ai-analysis/chart-data',
    method: 'get',
    response: ({ query }: any) => {
      const timeRange = query.timeRange || 'today'
      const chartData = generateChartData(timeRange)
      
      console.log(' Mock: 获取AI图表数据', { timeRange, chartData })
      
      return {
        code: 200,
        message: 'success',
        data: chartData
      }
    }
  },
  
  // 处理未授权报警
  {
    url: '/api/ai-analysis/handle-alert',
    method: 'post',
    response: ({ body }: any) => {
      console.log(' Mock: 处理AI报警记录', body.recordId)
      
      return {
        code: 200,
        message: '报警处理成功',
        data: true
      }
    }
  }
] as MockMethod[] 
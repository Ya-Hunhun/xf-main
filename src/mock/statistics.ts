import { MockMethod } from 'vite-plugin-mock'
import type { statistics, PieChartData, BarChartData, DeviceStats } from '../api/shuju/type'

// 生成统计数据，根据时间范围返回不同数据
const generateStatistics = (timeRange: string = 'today'): statistics[] => {
  const baseData = {
    today: [
      { id: 'alarm', label: '今日报警', value: '24', change: '+8 较昨日' },
      { id: 'device', label: '在线设备', value: '156', change: '+12 较昨日' },
      { id: 'ai', label: 'AI检测', value: '892', change: '+45 较昨日' },
      { id: 'rate', label: '处理率', value: '98.5%', change: '持平' }
    ],
    week: [
      { id: 'alarm', label: '本周报警', value: '142', change: '+28 较上周' },
      { id: 'device', label: '在线设备', value: '156', change: '+5 较上周' },
      { id: 'ai', label: 'AI检测', value: '5,247', change: '+312 较上周' },
      { id: 'rate', label: '处理率', value: '97.8%', change: '-0.7% 较上周' }
    ],
    month: [
      { id: 'alarm', label: '本月报警', value: '687', change: '+156 较上月' },
      { id: 'device', label: '在线设备', value: '156', change: '持平' },
      { id: 'ai', label: 'AI检测', value: '23,456', change: '+1,892 较上月' },
      { id: 'rate', label: '处理率', value: '96.9%', change: '-1.2% 较上月' }
    ]
  }
  
  return baseData[timeRange as keyof typeof baseData] || baseData.today
}

// 生成饼图数据
const generatePieChartData = (timeRange: string): PieChartData[] => {
  const dataByTimeRange = {
    today: [
      { label: '移动检测', value: 45, color: '#3B82F6' },
      { label: '入侵报警', value: 25, color: '#EF4444' },
      { label: '设备异常', value: 20, color: '#F59E0B' },
      { label: '系统事件', value: 10, color: '#10B981' }
    ],
    week: [
      { label: '移动检测', value: 312, color: '#3B82F6' },
      { label: '入侵报警', value: 168, color: '#EF4444' },
      { label: '设备异常', value: 89, color: '#F59E0B' },
      { label: '系统事件', value: 45, color: '#10B981' }
    ],
    month: [
      { label: '移动检测', value: 2000, color: '#3B82F6' },
      { label: '入侵报警', value: 687, color: '#EF4444' },
      { label: '设备异常', value: 423, color: '#F59E0B' },
      { label: '系统事件', value: 156, color: '#10B981' }
    ]
  }
  
  return dataByTimeRange[timeRange as keyof typeof dataByTimeRange] || dataByTimeRange.today
}

// 生成柱状图数据
const generateBarChartData = (timeRange: string): BarChartData => {
  const labels = ['前门', '后门', '车间', '仓库', '停车场']
  
  const dataByTimeRange = {
    today: {
      labels,
      online: [8, 12, 15, 9, 6],
      offline: [2, 1, 0, 3, 1]
    },
    week: {
      labels,
      online: [52, 68, 71, 58, 43],
      offline: [8, 4, 1, 12, 7]
    },
    month: {
      labels,
      online: [198, 245, 267, 223, 189],
      offline: [23, 15, 8, 34, 18]
    }
  }
  
  return dataByTimeRange[timeRange as keyof typeof dataByTimeRange] || dataByTimeRange.today
}

// 生成设备统计数据
const generateDeviceStats = (): DeviceStats => {
  return {
    online: 12 + Math.floor(Math.random() * 5),
    offline: Math.floor(Math.random() * 3),
  }
}

export default [
  // 获取统计数据
  {
    url: '/api/statistics',
    method: 'get',
    response: ({ query }: any) => {
      const timeRange = query.timeRange || 'today'
      const data = generateStatistics(timeRange)
      
      console.log(' Mock: 获取统计数据', { timeRange, data })
      
      return {
        code: 200,
        message: 'success',
        data: data
      }
    }
  },
  
  // 获取饼图数据
  {
    url: '/api/chart/pie',
    method: 'get',
    response: ({ query }: any) => {
      const timeRange = query.timeRange || 'today'
      const data = generatePieChartData(timeRange)
      
      console.log(' Mock: 获取饼图数据', { timeRange, data })
      
      return {
        code: 200,
        message: 'success',
        data: data
      }
    }
  },
  
  // 获取柱状图数据
  {
    url: '/api/chart/bar',
    method: 'get',
    response: ({ query }: any) => {
      const timeRange = query.timeRange || 'today'
      const data = generateBarChartData(timeRange)
      
      console.log(' Mock: 获取柱状图数据', { timeRange, data })
      
      return {
        code: 200,
        message: 'success',
        data: data
      }
    }
  },
  
  // 获取设备统计数据
  {
    url: '/api/device/stats',
    method: 'get',
    response: () => {
      const data = generateDeviceStats()
      
      console.log(' Mock: 获取设备统计数据', data)
      
      return {
        code: 200,
        message: 'success',
        data: data
      }
    }
  }
] as MockMethod[] 
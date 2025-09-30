import request from "../../utils/request";
import type { statistics, PieChartData, BarChartData, DeviceStats } from "./type";

// 获取统计数据
export function getStatistics(timeRange: string = 'today'): Promise<statistics[]> {
  return request({
    url: '/api/statistics',
    method: 'get',
    params: { timeRange }
  });
}

// 获取饼图数据
export function getPieChartData(timeRange: string = 'today'): Promise<PieChartData[]> {
  return request({
    url: '/api/chart/pie',
    method: 'get',
    params: { timeRange }
  });
}

// 获取柱状图数据
export function getBarChartData(timeRange: string = 'today'): Promise<BarChartData> {
  return request({
    url: '/api/chart/bar',
    method: 'get',
    params: { timeRange }
  });
}

// 获取设备统计数据
export function getDeviceStats(): Promise<DeviceStats> {
  return request({
    url: '/api/device/stats',
    method: 'get'
  });
}

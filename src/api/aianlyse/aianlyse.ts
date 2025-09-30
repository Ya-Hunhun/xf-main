import request from "../../utils/request";
import type { DetectionRecord, AIStats, ChartData } from "./type";

// 获取检测记录列表
export function getDetectionRecords(timeRange: string = 'today'): Promise<DetectionRecord[]> {
  return request({
    url: '/api/ai-analysis/detection-records',
    method: 'get',
    params: { timeRange }
  });
}

// 获取AI统计数据
export function getAIStats(timeRange: string = 'today'): Promise<AIStats> {
  return request({
    url: '/api/ai-analysis/stats',
    method: 'get',
    params: { timeRange }
  });
}

// 获取图表数据
export function getChartData(timeRange: string = 'today'): Promise<ChartData> {
  return request({
    url: '/api/ai-analysis/chart-data',
    method: 'get',
    params: { timeRange }
  });
}


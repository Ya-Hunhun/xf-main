// 设置相关的类型定义

// 登录记录
export interface LoginRecord {
  type: string;
  ip: string;
  location: string;
  device: string;
  time: string;
  success: boolean;
}

// 短信通知设置参数
export interface SmsNotificationParams {
  smsEnabled: boolean;
}

// 通用响应类型
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}
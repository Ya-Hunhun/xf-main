import request from '../../utils/request'
import type { 
  LoginRecord, 
  SmsNotificationParams,
  ApiResponse 
} from './type'

// 设置短信通知开关
export function setSmsNotification(data: SmsNotificationParams): Promise<ApiResponse> {
  return request({
    url: '/api/settings/sms-notification',
    method: 'post',
    data
  })
}

// 获取登录记录
export function getLoginRecords(): Promise<LoginRecord[]> {
  return request({
    url: '/api/settings/login-records',
    method: 'get'
  })
}
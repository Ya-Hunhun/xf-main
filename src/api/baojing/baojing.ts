import request from "../../utils/request";
import { 
  AlarmItem, 
  AlarmStatistics, 
  // AlarmTypeStats, 
  AlarmQueryParams, 
  AlarmListResponse, 
  HandleAlarmParams,
  AlarmTypesResponse,
  CameraAlarm,
  CameraAlarmResponse,
} from "./type";

// 获取设备报警列表
export function getAlarmList(params?: AlarmQueryParams): Promise<AlarmListResponse> {
  return request({
    url: '/sip-route/sip/alarm/list',
    method: 'get',
    params
  });
}

// 获取设备报警统计数据
export function getAlarmStatistics(): Promise<AlarmStatistics> {
  return request({
    url: '/sip-route/sip/alarm/getAlarmCount',
    method: 'get'
  });
}

// 获取设备报警类型
export function getAlarmType(): Promise<AlarmTypesResponse[]> {
  return request({
    url: '/sip-route/sip/alarm/types',
    method: 'get'
  });
}


// 处理设备报警
export function handleAlarm(data:HandleAlarmParams): Promise<AlarmItem> {
  return request({
    url: '/sip-route/sip/alarm/doAlarm',
    method: 'post',
    data
  });
}


// 删除设备报警
export function deleteAlarm(params: {id:string}): Promise<{ success: boolean; message: string }> {
  return request({
    url: `/sip-route/sip/alarm/delDeviceAlarm`,
    method: 'delete',
    params
  });
}

// 获取处理人员
export function getHandlers(): Promise<{ name: string; avatar: string }[]> {
  return request({
    url: '/api/alarm/handlers',
    method: 'get'
  });
}

// 获取摄像头报警列表
export function getCameraAlarmList(params:CameraAlarm): Promise<CameraAlarmResponse> {
  return request({
    url: '/sip-route/sip/alarm/cameraAlarmList',
    method: 'get',
    params
  });
}

//处理摄像头报警
export function handlCameraAlarm(data:HandleAlarmParams): Promise<any> {
  return request({
    url: '/sip-route/sip/alarm/handleCameraAlarm',
    method: 'post',
    data
  });
}

// 删除设备报警
export function deleteCameraAlarm(params:{id: string}): Promise<{ success: boolean; message: string }> {
  return request({
    url: `/sip-route/sip/alarm/delCameraAlarm`,
    method: 'delete',
    params
  });
}


//获取报警图片
export function getImages(params:{filename:string}): Promise<Blob> {
  return request({
    url: '/sip-route/sip/alarm/images',
    method: 'get',
    params,
    responseType: 'blob'
  });
}

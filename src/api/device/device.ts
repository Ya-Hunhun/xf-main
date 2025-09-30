import request from "../../utils/request";
import type {
  Device,
  DeviceType,
  DeviceListParams,
  DeviceListResponse,
  DeviceAreaParams,
  CreateDeviceParams,
  UpdateDeviceParams,
} from "./type";

// 获取设备列表
export function getDeviceList(params: DeviceListParams): Promise<DeviceListResponse> {
  return request({
    url: '/sip-route/sip/devices/list',
    method: 'get',
    params
  })
}
//获取设备类型

export function getDeviceType():Promise<DeviceType[]>{
  return request({
    url: '/sip-route/sip/devices/getDeviceTypes',
    method: 'get',
  })
}

//获取设备安装地址
export function getDeviceArea():Promise<any>{
  return request({
    url: '/sip-route/sip/camera-group/all',
    method: 'get',
  })
}


// 添加设备
export function createDevice(data: CreateDeviceParams){
  return request({
    url: '/sip-route/sip/devices/add',
    method: 'post',
    data
  })
}

// 更新设备
export function updateDevice(data: UpdateDeviceParams): Promise<Device> {
  return request({
    url: '/sip-route/sip/devices/update',
    method: 'put',
    data
  })
}

// 删除设备
export function deleteDevice(params: {id: number}){
  return request({
    url:'/sip-route/sip/devices/delete',
    method: 'delete',
    params
  })
}



// 设备基础信息接口
export interface Device {
  id: number
  serialNumber: string 
  gatewayId: string
  manufacturer:string
  imei: string
  type: string
  model: string
  bindGroupId: number
  bindCameraId: number
  installationTime: string
  procurementTime: string
  groupName: string
  address: string
  status: string
}

// 设备查询参数
export interface DeviceListParams {
  pageNum: number
  pageSize: number
  gatewayId?:string
  // searchKeyword?: string    // 搜索关键词
  deviceType?: number      // 设备类型筛选
  deviceStatus?: string          // 状态筛选  
  serialNumber?:string           //设备型号
  // protocol?: string        // 协议类型筛选
  // manufacturer?: string    // 厂商筛选s
  // sortField?: string       // 排序字段
  // sortOrder?: 'asc' | 'desc' // 排序方向
}

// 设备列表响应
export interface DeviceListResponse {
  records: Device[]
  total: number
  size: number
  current: number
  pages: number
}

//设备列表
export interface DeviceAreaParams {
  records: Device[]
  total: number
  size: number
  current: number
  pages: number
}

//设备类型
export interface DeviceType {
  id:number
  prefix:string
  deviceTypeName:string
  description:string
  createTime:string
  updateTime:string
}


// 创建设备参数
export interface CreateDeviceParams {
  serialNumber: string
  gatewayId?: string
  manufacturer: string
  imei?: string
  type: string
  model: string
  bindGroupId: number
  bindCameraId: number
  installationTime?: string
  procurementTime: string
  // ip?: string
  // location: string
  // installationArea?: string
  // purchaseDate: string
  // protocol: string
  // name: string
  // status?: 'online' | 'offline' | 'disabled' | 'maintenance'
}

// 更新设备参数
export interface UpdateDeviceParams {
  id: number
  serialNumber:string
  gatewayId?: string
  imei?: string
  manufacturer?: string
  type?: string
  model?: string
  bindGroupId:number
  bindCameraId?:number
  installationTime?: string
  procurementTime:string
  purchaseDate?: string
  status?: string
}

// 设备统计信息
export interface DeviceStatsResponse {
  total: number           // 设备总数
  online: number          // 在线设备数
  offline: number         // 离线设备数
  disabled: number        // 未安装设备数
  maintenance: number     // 维护中设备数
  byType: {              // 按类型统计
    [key: string]: number
  }
  byManufacturer: {      // 按厂商统计
    [key: string]: number
  }
  byProtocol: {          // 按协议统计
    [key: string]: number
  }
}

// 批量操作参数
export interface BatchOperationParams {
  deviceIds: number[]
  operation: 'delete' | 'enable' | 'disable' | 'maintenance'
}

// 批量导入设备参数
export interface ImportDeviceItem {
  serialNumber: string
  name: string
  deviceType: string
  model: string
  manufacturer: string
  gatewayId?: string
  imei?: string
  ip?: string
  location: string
  installationArea?: string
  installationTime?: string
  purchaseDate: string
  protocol: string
}

// 批量导入响应
export interface ImportDeviceResponse {
  total: number
  success: number
  failed: number
  skipped: number
  errors: string[]
}

// 设备操作日志
export interface DeviceLog {
  id: number
  deviceId: number
  deviceName: string
  operation: string      // 操作类型
  operatorId?: number    // 操作人ID
  operatorName?: string  // 操作人姓名
  description: string    // 操作描述
  createTime: string     // 操作时间
}

// 设备日志查询参数
export interface DeviceLogParams {
  page: number
  pageSize: number
  deviceId?: number
  operation?: string
  startTime?: string
  endTime?: string
}

// 设备日志响应
export interface DeviceLogResponse {
  list: DeviceLog[]
  total: number
  page: number
  pageSize: number
}

// 设备详情响应
export interface DeviceDetailResponse extends Device {
  relatedCameras?: string[]  // 关联摄像头
  maintenanceRecords?: {     // 维护记录
    id: number
    type: string
    description: string
    maintainer: string
    createTime: string
  }[]
  specifications?: {         // 设备规格
    [key: string]: any
  }
}

// API响应通用格式
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

// 设备类型选项
export interface DeviceTypeOption {
  value: string
  label: string
  icon?: string
}

// 厂商选项
export interface ManufacturerOption {
  value: string
  label: string
}

// 协议类型选项
export interface ProtocolOption {
  value: string
  label: string
}

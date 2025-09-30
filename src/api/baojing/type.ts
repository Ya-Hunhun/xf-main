// 报警信息接口类型定义

export interface AlarmItem {
  id: string;
  deviceId:string;
  reason:string;
  status:string;
  alarmTime:string;
  imei:string;
  serialNumber:string;
  type:string;
  model:string;
  groupName:string;
  address:string;
  responder?:string;
  remark?:string;
}

export interface AlarmStatistics {
  totalAlarm: number;
  totalProcessing: number;
  totalProcessed: number;
  totalUnprocessed: number;
  intrudeAlarm:number;
  smokeAlarm:number;
  temperatureAlarm:number;
  humidityAlarm:number;
  currentAlarm:number;
  doorAlarm:number;
  offlineAlarm:number;
  voltageAlarm:number;
}

export interface AlarmTypeStats {
  type: string;
  count: number;
  percentage: number;
}

// 设备报警列表查询参数
export interface AlarmQueryParams {
  pageNum: number;
  pageSize: number;
  deviceId?:string;
  type?:string;
  imei?:string;
  status?:string;
  reason?:string;
  responder?:string
}
//摄像头报警查询参数
export interface CameraAlarm {
  pageNum: number;
  pageSize: number;
  sn?:string;
  status?:string;
  priority?:string;

}
//摄像头报警响应
export interface CameraAlarmResponse {
  current:string;
  pages:number;
  records:[{
    id:string;
    alarmTime: number;
    description: number;
    priority:string;
    sn:string;
    status?:string;
  }]
  size:number;
  total:number;
}



// 分页响应
export interface AlarmListResponse {
  records: AlarmItem[];
  total: number;
  size:number;
  pages: number;
  current: number;
}

//类型响应
export interface AlarmTypesResponse {
  id:number;
  alarmTypeName:string;
  bindDeviceTypeId?:string;
  createTime:string;
}

// 处理报警参数
export interface HandleAlarmParams {
  id: number;
  result?: string;
  status: string;
  remark?: string;
}

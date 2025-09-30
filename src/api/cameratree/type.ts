// 摄像头状态枚举
export type DeviceStatus = 'online' | 'offline';

// 节点类型
export type NodeType = 'folder' | 'camera';

// 摄像头信息接口
export interface Camera {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: DeviceStatus;
  ip: string;
  time: string;
  alert: boolean;
  alertMessage?: string;
}

//获取摄像头列表
export interface CameraList{
  pageNum:number;
  pageSize:number;
  isLive?:string;
  sn?:string;
  name?:string;
  groupName?:string;
}

// 摄像头UI显示信息
export interface DeviceUI {
  temperature: string;//
  humidity: string;
  voltage: string;
  current: string;
}

// 摄像头树区域接口
export interface DeviceArea {
  id: string;
  groupName: string;
  cameras: Camera[];
  children?:DeviceArea[]
  type?: string;
  longitude?: string; 
  latitude?: string; 
  createTime?:string;// 创建时间
  updateTime?:string;// 更新时间
  address?: string;
  parentGroupId?: string; // 父节点ID，支持嵌套结构
  groupDescription?: string;
  //nodeType:NodeType;// 节点类型，区分文件夹和设备
}

// 获取摄像头树响应接口
export interface GetDeviceTreeResponse {
  success: boolean;
  data: DeviceArea[];
  message?: string;
}


// 添加节点请求接口
export interface AddNodeRequest {
  groupName: string;
  areaCode:string;
  type:string;
  longitude:string;
  latitude:string;
  address:string;
  groupDescription:string;
  parentGroupId?: string;
}

// 添加摄像头请求接口
export interface AddCameraRequest {
  username:string;
  password:string;
  cameraName: string;
  cameraType:string;
  cameraSn:string;
  cameraGroupId: any;  
  isLive:string;
}


// 添加节点响应接口
export interface AddNodeResponse {
  success: boolean;
  message?: string;
  data?: DeviceArea | Camera;
}

// 删除节点请求接口
export interface DeleteNodeRequest {
  id: number;
}

// 删除节点响应接口
export interface DeleteNodeResponse {
  success: boolean;
  message?: string;
}

// 更新摄像头状态请求接口
export interface UpdateDeviceStatusRequest {
  sn: string;
  status: DeviceStatus;
  time?: string;
  alert?: boolean;
  alertMessage?: string;
}

// 更新摄像头状态响应接口
export interface UpdateDeviceStatusResponse {
  success: boolean;
  message?: string;
  data?: Camera;
}


//更新摄像头
export interface UpdateNodeRequest {
  id:number;
  username:string;
  password:string;
  cameraName:string;
  cameraType:string;
  cameraSn:string;
  cameraGroupId:string;
}

//更新摄像头树
export interface UpdateCameraTreeRequest {
  id:number
  groupName:string
  areaCode:string
  type:string
  longitude:string
  latitude:string
  address:string
  groupDescription:string
  parentGroupId?:number
}

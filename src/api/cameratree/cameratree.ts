import request from "../../utils/request";
import type {
  // GetDeviceTreeResponse,
  // DeviceArea,
  AddNodeRequest,
  AddNodeResponse,
  AddCameraRequest,
  DeleteNodeRequest,
  DeleteNodeResponse,
  UpdateDeviceStatusRequest,
  UpdateDeviceStatusResponse,
  UpdateNodeRequest,
  CameraList,
  UpdateCameraTreeRequest
} from './type';

/**
 * 获取摄像头树数据
 * @returns Promise<GetDeviceTreeResponse>
 */
export const getCameraTree = async ()=> {
  // console.log(' 获取摄像头树数据');
  try {
    const response:any = await request.get('/sip-route/sip/camera-group/all',);
    // console.log(' 摄像头树数据获取成功:', response);
    return response;
  } catch (error) {
    // console.error(' 获取摄像头树数据失败:', error);
    throw error;
  }
};




/**
 * 获取摄像头数据
 * @returns Promise<>
 */
export const getCameraData = async (params:{groupId:number})=>{
  // console.log(' 获取区域摄像头数据');
  try {
    const response: any = await request.get('/sip-route/sip/camera/getByGroupId',{params});
    // console.log(' 区域摄像头数据获取成功:', response);
    return response;
  } catch (error) {
    // console.error(' 获取区域摄像头数据失败:', error);
    throw error;
  }
}

export const getCameraDetail = async (params:{id:number})=>{
  // console.log(' 获取单个摄像头详细数据');
  try {
    const response: any = await request.get('/sip-route/sip/camera/getById',{params});
    // console.log(' 单个摄像头详细数据获取成功:', response);
    return response;
  } catch (error) {
    // console.error(' 获取单个摄像头详细数据失败:', error);
    throw error;
  }
}


export const getCameraList = async (params:CameraList)=>{
  // console.log(' 获取所有摄像头数据');
  try {
    const response: any = await request.get('/sip-route/sip/camera/list',{params});
    // console.log(' 摄像头数据获取成功:', response);
    return response;
  } catch (error) {
    // console.error(' 获取摄像头数据失败:', error);
    throw error;
  }
}
/**
 * 添加节点（文件夹或摄像头）
 * @param data 节点数据
 * @returns Promise<AddNodeResponse>
 */
//添加文件夹（区域）
export const addNode = async (data: AddNodeRequest): Promise<AddNodeResponse> => {
  // console.log(' 添加节点:', data);
  try {
    const response: any = await request.post('/sip-route/sip/camera-group/add', data);
    // console.log(' 节点添加成功:', response);
    return response;
  } catch (error) {
    // console.error(' 添加节点失败:', error);
    throw error;
  }
};

//添加摄像头
export const addCamera = async (data: AddCameraRequest): Promise<AddNodeResponse> => {
  console.log(' 添加节点:', data);
  
  try {
    const response: any = await request.post('/sip-route/sip/camera/add', data);
    console.log(' 节点添加成功:', response);
    return response;
  } catch (error) {
    console.error(' 添加节点失败:', error);
    throw error;
  }
};

/**
 * 删除节点文件夹
 * @param params 删除节点数据
 * @returns Promise<DeleteNodeResponse>
 */
export const deleteNode = async (params: DeleteNodeRequest): Promise<DeleteNodeResponse> => {
  console.log(' 删除节点:', params);
  try {
    const response: any = await request.delete('/sip-route/sip/camera-group/delete', { params });
    console.log(' 节点删除成功:', response);
    return response;
  } catch (error) {
    console.error(' 删除节点失败:', error);
    throw error;
  }
};
/**
 * 删除节点摄像头
 * @param params 删除节点数据
 * @returns Promise<DeleteNodeResponse>
 */
export const deleteCamera = async (params: DeleteNodeRequest): Promise<DeleteNodeResponse> => {
  console.log(' 删除节点:', params);
  try {
    const response: any = await request.delete('/sip-route/sip/camera/delete', { params });
    console.log(' 节点删除成功:', response);
    return response;
  } catch (error) {
    console.error(' 删除节点失败:', error);
    throw error;
  }
};

//订阅摄像头（海康）
//获取订阅状态
export const getSubscribeAlarmStatus = async (params: {sn:string}): Promise<any> => {
  console.log(' 获取摄像头订阅状态:', params);
  try {
    const response: any = await request.get('/sip-route/video/getSubscribeAlarmStatus', { params });
    console.log(' 获取摄像头订阅状态成功:', response);
    return response;
  } catch (error) {
    console.error(' 获取摄像头订阅状态失败:', error);
    throw error;
  }
};

//订阅摄像头

export const subscribeAlarmBySn = async (params: {sn:string}): Promise<any> => {
  console.log(' 订阅摄像头:', params);
  try {
    const response: any = await request.get('/sip-route/video/subscribeAlarmBySn', { params });
    console.log(' 订阅摄像头成功:', response);
    return response;
  } catch (error) {
    console.error(' 订阅摄像头失败:', error);
    throw error;
  }
};

//取消订阅
export const unsubscribeAlarmBySn = async (params: {sn:string}): Promise<any> => {
  console.log(' 取消摄像头订阅:', params);
  try {
    const response: any = await request.get('/sip-route/video/unsubscribeAlarmBySn', { params });
    console.log(' 取消摄像头订阅成功:', response);
    return response;
  } catch (error) {
    console.error(' 取消摄像头订阅失败:', error);
    throw error;
  }
};






/**
 * 批量更新摄像头状态
 * @param cameras 摄像头状态数组
 * @returns Promise<UpdateDeviceStatusResponse>
 */
export const batchUpdateCameraStatus = async (cameras: UpdateDeviceStatusRequest[]): Promise<UpdateDeviceStatusResponse> => {
  console.log(' 批量更新摄像头状态:', cameras);
  
  try {
    const response: any = await request.put('/api/cameratree/device/batch-status', { cameras });
    console.log(' 批量摄像头状态更新成功:', response);
    return response;
  } catch (error) {
    console.error(' 批量更新摄像头状态失败:', error);
    throw error;
  }
};

export const updateCamera = async (data: UpdateNodeRequest): Promise<any> => {
  console.log(' 更新摄像头:', data);
  
  try {
    const response: any = await request.put('/sip-route/sip/camera/update', data);
    console.log(' 摄像头更新成功:', response);
    return response;
  } catch (error) {
    console.error(' 更新摄像头失败:', error);
    throw error;
  }
};

export const updateCameraTree = async (data: UpdateCameraTreeRequest): Promise<any> => {
  console.log(' 更新摄像头树:', data);
  
  try {
    const response: any = await request.put('/sip-route/sip/camera-group/update', data);
    console.log(' 摄像头树更新成功:', response);
    return response;
  } catch (error) {
    console.error(' 更新摄像头树失败:', error);
    throw error;
  }
};




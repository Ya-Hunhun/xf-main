import request from '../../utils/request'
import { addmqttTopic, mqttTopic, updataMqttTopic } from './type'



//获取topic列表信息
export function getMqttTopic(): Promise<mqttTopic[]> {
  return request({
    url: 'sip-route/topic/list',
    method: 'get',
  })
}


//添加topic
export function addMqttTopic(data:addmqttTopic): Promise<any>{
  return request({
    url: 'sip-route/topic/add',
    method: 'post',
    data
  })
}


//删除topic
export function deleteMqttTopic(params:{mqttTopicId:number}): Promise<any>{
  return request({
    url: 'sip-route/topic/delete',
    method: 'delete',
    params
  })
}

//更新topic
export function updateMqttTopic(data:updataMqttTopic): Promise<any>{
  return request({
    url: 'sip-route/topic/update',
    method: 'put',
    data
  })
}

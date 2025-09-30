//mqttTopic
export interface mqttTopic {
    id: number;
    topicName: string;
    qos: number;
    description: string;
    enabled: string;
    status?:boolean;
    createTime?: string;
    updateTime?: string;
}

//列表请求参数
export interface addmqttTopic {
    topicName: string;
    qos: number;
    description: string;
    enabled: string;
}


//更新请求操作
export interface updataMqttTopic {
    id:number;
    topicName: string;
    qos: number;
    description: string;
    enabled: string;
}
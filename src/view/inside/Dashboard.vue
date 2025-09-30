<template>
    <div class="dashboard-container p-6 bg-gray-50">
        <time-layout></time-layout>
        
        <!-- 状态概览卡片 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-6 ">
            <Littlecard
                v-for="(card, index) in cardData"
                :key="index"
                :title="card.title"
                :value="card.value"
                :trend-text="card.trendText"
                :trend-icon="card.trendIcon"
                :trend-color="card.trendColor"
                :icon="card.icon"
                :icon-color="card.iconColor"
                :icon-bg-color="card.iconBgColor"
                :detail-label="card.detailLabel"
                :detail-value="card.detailValue"
                :detail-value-color="card.detailValueColor"
                :route = "card.route"
            />
        </div>

        <!-- 视频监控区域 -->
        <Videozone 
            :cameras="cameraData"
            @add-camera="handleAddCamera"
            @view-more="handleViewMore"
        />

        <!-- 设备监测与报警区域 -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 items-stretch">
            <!-- 环境监测 -->
            <div class="lg:col-span-2 h-[550px]">
                <Environment 
                @send-device="sendDevice"/>
            </div>
            
            <!-- 最新报警 -->
            <div class="lg:col-span-1 h-[550px]">
                <BaoJinfo
                :newAlarm="newAlarm"
                :isAlarm="isAlarm"
                @change-isAlarm="handleChangeIsAlarm"
                />
            </div>
        </div>

        <!-- AI分析区域 -->
        <div class="mb-6">
            <!-- <AIanlyse /> -->
        </div>

        <!-- 设备管理区域 -->
        <div class="mb-6">
            <Ldevice />
        </div>

    </div>
</template>

<script setup lang="ts">
import { ref,onMounted,watch } from 'vue'
import TimeLayout from '../../components/ui/Timelayout.vue'
import Littlecard from '../../components/Littlecard.vue'
import Videozone from '../../components/Videozone.vue'
import Environment from '../../components/Environment.vue'
import BaoJinfo from '../../components/BaoJinfo.vue'
import Ldevice from '../../components/Ldevice.vue'
import { use4916CameraStore } from '../../store/4916camera'
import { WSClient } from '@/websocket/xfWebsocket'
import { useEnvStore } from '@/store/environment'
import { getAlarmStatistics } from '@/api/baojing/baojing'
import { getCameraList } from '@/api/cameratree/cameratree'
import { getDeviceList } from '@/api/device/device'

interface AlarmType {
    id:string;
    AlarmType: string;
    DeviceId: string;
    address: string;
    State: string;
    alarmTime: string;
}

//报警信息
const newAlarm = ref<AlarmType>({
    AlarmType: '',
    DeviceId: '',
    address: '',
    State: '',
    alarmTime: '',
    id:''
})
const isAlarm = ref<boolean>(false)

//当前最新数据
const selectedArea = ref<number>()
const selectedDevice = ref<string>()
// 使用store
const cameraStore = use4916CameraStore()
// 环境数据
const EnvData = useEnvStore()

const cardData = ref([
    {
        title: "在线摄像头",
        value: 0,
        trendText: "加载中...",
        trendIcon: "fa-solid fa-spinner",
        trendColor: "text-gray-400",
        icon: "fa-solid fa-video",
        iconColor: "text-blue-600",
        iconBgColor: "rgba(37, 99, 235, 0.1)", // blue-600 + 10% 透明度
        detailLabel: "离线摄像头",
        detailValue: "--",
        detailValueColor: "text-red-600",
        route:'/jiankong'
    },
    {
        title: "报警总数",
        value: 0,
        trendText: "加载中...",
        trendIcon: "fa-solid fa-spinner",
        trendColor: "text-gray-400",
        icon: "fa-solid fa-bell",
        iconColor: "text-red-600",
        iconBgColor: "rgba(220, 38, 38, 0.1)", // red-600 + 10% 透明度
        detailLabel: "已处理报警",
        detailValue: "--",
        detailValueColor: "text-green-600",
        route:'/baojing'
    },
    {
        title: "检测设备",
        value: 0,
        trendText: "加载中...",
        trendIcon: "fa-solid fa-spinner",
        trendColor: "text-gray-400",
        icon: "fa-solid fa-microchip",
        iconColor: "text-teal-600",
        iconBgColor: "rgba(13, 148, 136, 0.1)", // teal-600 + 10% 透明度
        detailLabel: "正常运行率",
        detailValue: "--",
        detailValueColor: "text-green-600",
        route:'/device'
    },
    {
        title: "AI分析",
        value: 0,
        trendText: "加载中...",
        trendIcon: "fa-solid fa-spinner",
        trendColor: "text-gray-400",
        icon: "fa-solid fa-brain",
        iconColor: "text-purple-600",
        iconBgColor: "rgba(147, 51, 234, 0.1)", // purple-600 + 10% 透明度
        detailLabel: "识别准确率",
        detailValue: "--",
        detailValueColor: "text-green-600",
        route:'/analyse'
    }
]);


//获取卡片数据
const loadCardData = async ()=>{
    const [alarm , camera ,device]=  await Promise.all([getAlarmStatistics(), getCameraList({pageNum: 1,pageSize: 1}),getDeviceList({pageNum: 1,pageSize: 1}) ])
    if(alarm){
        cardData.value.map(card=>{
            if(card.title === '报警总数')
            card.value = alarm.totalAlarm
        })
    }
    if(camera){
        cardData.value.map(card=>{
            if(card.title === '在线摄像头')
            card.value = camera.total
        })
    }
    if(device){
        cardData.value.map(card=>{
            if(card.title === '检测设备')
            card.value = device.total
        })
    }
}

//获取用户选择区域及设备，用于查询该区域最新设备数据
const sendDevice = (areaId:number,Device:string) =>{
   selectedArea.value = areaId
   selectedDevice.value = Device
}

//判断是否报警
const handleChangeIsAlarm = () => {
    isAlarm.value = false
    cardData.value[1].value++
}

//创建websocket连接实例
const wsClient = new WSClient();

const loadData = ref()
const cameraData = ref<any>([])

// 从4916camera store获取摄像头数据，转换为Videozone组件需要的格式
const getcameraData = () => {
    const realCameras = cameraStore.cameras.map((camera, index) => ({
        id: Number(camera.id),
        title: camera.name,
        status: camera.status,
        area: camera.type || '监控区域',
        imageUrl: `https://picsum.photos/id/${1016 + index}/800/600`, // 使用不同的图片
        videoUrl: camera.videoUrl || '', // 直接使用store中的videoUrl
        currentTime: camera.time,
        offlineTime: camera.status === 'offline' ? camera.time : undefined,
        sn: camera.sn,
        temperature: 1,
        humidity: 1,
        voltage: camera.voltage,
        current: 1,
        alert: camera.alert,
        alertMessage: camera.alertMessage
    }));
    cameraData.value = realCameras;
};

const handleAddCamera = () => {
    // console.log('添加摄像头');
    // 这里可以打开添加摄像头的弹窗或跳转到相应页面
};

const handleViewMore = () => {
    // console.log('查看更多摄像头');
    // 这里可以跳转到视频监控页面
};

// 自动获取摄像头视频URL
const fetchVideoUrls = async () => {
    console.log('🎬 开始获取摄像头视频URL');
    
    // 获取前4个摄像头的视频URL
    const cameras = cameraStore.cameras.slice(0, 4);
    for (const camera of cameras) {
        if (!camera.videoUrl) {
            try {
                console.log(`📡 获取摄像头 ${camera.name} 的视频URL`);
                await cameraStore.fetchCameraVideoUrl(camera.sn);
            } catch (error) {
                console.error(`获取摄像头 ${camera.name} 视频URL失败:`, error);
            }
        }
    }
};

// 监听摄像头状态变化，自动获取视频URL
watch(() => cameraStore.cameras, async (newCameras: any[], oldCameras: any[]) => {

    getcameraData()
    // 检查是否有摄像头从离线变为在线
    for (const newCamera of newCameras) {
        const oldCamera = oldCameras?.find((c: any) => c.sn === newCamera.sn);
        
        // 如果摄像头从离线变为在线，且没有视频URL，则自动获取
        if (oldCamera && 
            oldCamera.status === 'offline' && 
            newCamera.status === 'online' && 
            !newCamera.videoUrl) {
            
            // console.log(`📡 摄像头 ${newCamera.name} 重连成功，自动获取视频URL`);
            try {
                await cameraStore.fetchCameraVideoUrl(newCamera.sn);
            } catch (error) {
                console.error(`获取摄像头 ${newCamera.name} 视频URL失败:`, error);
            }
        }
    }
}, { deep: true });

// 组件挂载时连接WebSocket
onMounted(async () => {

    // 计算摄像头数据
    getcameraData()

    //加载卡片数据
    loadCardData()

    //获取区域摄像头设备基本数据
    await EnvData.getArea()
    
    await EnvData.getCamera()

    await EnvData.addDevices()

    // 自动获取视频URL
    fetchVideoUrls()

    //建立websocket连接
    wsClient.connect()

    wsClient.on('open', () => {
        console.log('WebSocket连接成功');
    });

    wsClient.on('message', (data) => {
        //JSON字符串合法化
        const tem = JSON.parse(data.content.replace(/"data": "(\{.*?\})"/g, '"data": $1'));

        // 处理环境数据
        if (tem.payload) {
            const devices = JSON.parse(tem.payload).devices
            const devicesId = devices.map((i: { deviceId: any }) => i.deviceId)
            loadData.value = devices
            
            //判断摄像头是否在监控中
            cameraStore.cameras.forEach(camera=>{
                EnvData.cameras.map(c => {
                    //数据是否绑定摄像头 && 该摄像头在cameraStore中
                    const exists = c.devices.some(d => d === devicesId[0]) && c.id === camera.id

                    if(!exists) return

                    //将筛选数据并保存到CamerStore中
                    devices.forEach((device: { deviceId: any; deviceData: any }) =>{
                        const { deviceId, deviceData } = device;
                        if(deviceId.includes('ttehty')){
                            if(deviceData.humidity){
                                camera.humidity = String(deviceData.humidity / 10)   
                            }
                            
                            if(deviceData.temperature)
                            camera.temperature = String(deviceData.temperature /10)
                        }

                        if(deviceId.includes("airsth")){
                            if(deviceData.current)
                            camera.current = String(deviceData.current / 10)
                        }
                    })

                })
            })
            
        }

        // 处理报警数据
        else {
            const address = EnvData.areas.find(area => area.devices.some(d => d === tem.DeviceID))?.address
            console.log(tem,'=====================tem=============')
            newAlarm.value = { ...tem, alarmTime: Date.now(), address }
            isAlarm.value = true
            //判断设备绑定摄像头
            //监测监控区域摄像头是否报警
            cameraStore.cameras.forEach(camera => {
                EnvData.areas.map(area => {
                    const exists = area.devices.some(d => d === tem.DeviceID) && area.cameraId === camera.id
                    if (exists) {
                        camera.status = 'alarm'
                        camera.alert = true
                        camera.alertMessage = tem.AlarmType
                    }
                })
            })

            EnvData.newAlarm = newAlarm.value

        }

    });

});

//获取并处理最新设备数据
watch([loadData],() => {

    //用于环境数据监测
    const targetArea = EnvData.areas.find(area => area.Id === selectedArea.value);
    if (!targetArea) return; // 提前退出，减少嵌套

    loadData.value.forEach((device: { deviceId: any; deviceData: any }) => {
      const { deviceId, deviceData } = device; // 解构赋值简化访问
      
      // 检查设备是否属于目标区域
      if (!targetArea.devices.includes(deviceId)) return;
      
      // 处理'ttehty'类型设备
      if (deviceId === selectedDevice.value) {
        if(deviceData.temperature)
        EnvData.newEnvData.temperature = deviceData.temperature / 10;
        if(deviceData.humidity)
        EnvData.newEnvData.humidity = deviceData.humidity / 10;
      }
      // 处理'airsth'类型设备
      if (deviceId.includes('airsth') && deviceData.current !== undefined) {
        if(deviceData.current)
        EnvData.newEnvData.current = deviceData.current / 10;
      }
    });
    
}, { deep: true })

</script>

<style>
/* 全局隐藏滚动条 */
html, body {
    overflow-x: hidden;
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE and Edge */
}

html::-webkit-scrollbar,
body::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
}

/* 隐藏所有容器的滚动条 */
* {
    scrollbar-width: none;
    -ms-overflow-style: none;
}

*::-webkit-scrollbar {
    display: none;
}
</style>

<style scoped>
/* Dashboard容器样式 */

</style>
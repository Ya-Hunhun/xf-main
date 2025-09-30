<template>
  <div class="flex flex-col items-center space-y-1">
    <!-- 当前区域图标 -->
    <div 
      class="rounded flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
      :class="getAreaStyle(level)"
      :title="area.groupName + '(' + 1   + '个设备)'"
    >
      <i class="fa-solid fa-layer-group text-xs" :class="getAreaIconColor(level)"></i>
    </div>
    
    <!-- 连接线 -->
    <div v-if="hasChildren || (area.cameras && area.cameras.length > 0)" class="w-1 h-2 bg-gray-200"></div>
    
    <!-- 子区域（递归显示） -->
    <CollapsedAreaNode 
      v-for="childArea in getChildAreas()" 
      :key="childArea.id"
      :area="childArea"
      :level="level + 1"
      :device-tree-areas="deviceTreeAreas"
      @add-device-to-monitor="$emit('add-device-to-monitor', $event)"
    />
    <!-- 当前区域的设备（最多显示3个） -->
    <div 
      v-for="device in (getCameraData() || []).slice(0, 3)" 
      :key="device.id"
      class="w-5 h-5 rounded bg-gray-100 flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors"
      :title="device.name + ' - 点击添加到监控'"
      @click="$emit('add-device-to-monitor', device)"
    >
      <div 摄像头状态
        class="w-1.5 h-1.5 rounded-full"
        :class="{
          'bg-green-500': device.status === 'online',
          'bg-gray-400': device.status === 'offline'
        }"
      ></div>
    </div>
    
    <!-- 显示更多设备的数量 -->
    <div v-if="area.cameras && area.cameras.length > 3" class="text-xs text-gray-400 px-1">
      +{{ area.cameras.length - 3 }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Camera {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: 'online' | 'offline' |'alarm';
  ip?: string;
  temperature?: string;
  humidity?: string;
  voltage?: string;
  current?: string;
  time: string;
  alert: boolean;
  alertMessage?: string;
}

interface DeviceArea {
  id: number;
  groupName: string;
  cameras: Camera[];
  parentId?: string;
  children?:DeviceArea[]
}

interface CollapsedAreaNodeProps {
  area: DeviceArea;
  level: number;
  deviceTreeAreas: DeviceArea[];
}

const props = defineProps<CollapsedAreaNodeProps>();

// console.log(props.deviceTreeAreas,'=========zaizheli========')
const getChildAreas = () => {
  if (!props.deviceTreeAreas) {
    console.warn('getChildAreas: deviceTreeAreas is undefined');
    return [];
  }
  return props.area.children || [];
};

const hasChildren = computed(() => {
  return getChildAreas().length > 0;
});

const getAreaStyle = (level: number) => {
  const sizes = ['w-8 h-8', 'w-7 h-7', 'w-6 h-6', 'w-5 h-5', 'w-4 h-4'];
  const backgrounds = ['bg-green-100', 'bg-yellow-100', 'bg-purple-100', 'bg-pink-100', 'bg-indigo-100'];
  
  const sizeIndex = Math.min(level, sizes.length - 1);
  const bgIndex = level % backgrounds.length;
  
  return `${sizes[sizeIndex]} ${backgrounds[bgIndex]}`;
};

const getAreaIconColor = (level: number) => {
  const colors = ['text-green-600', 'text-yellow-600', 'text-purple-600', 'text-pink-600', 'text-indigo-600'];
  return colors[level % colors.length];
};


const getCameraData = ()=>{
  const tem:any = props.area.cameras
  return tem.map((i:any)=>({
    id:i.id,
    name:i.cameraName,
    sn:i.cameraSn,
    type: i.cameraType,
    temperature: i.temperature,
    humidity: i.humidity,
    time: i.time,
    alert: undefined,
    alertMessage: undefined
  }))
}

// 计算区域及其所有子区域的设备总数
const getTotalDeviceCount = (area: DeviceArea): number => {
  if (!area) {
    console.warn('getTotalDeviceCount: area is undefined');
    return 0;
  }
//啊啊啊五环你比四环多一环 
//你就要变心像时光难倒回，我只有在梦里相依偎
// 
  if (!area.cameras) {
    console.warn('getTotalDeviceCount: area.cameras is undefined for area:', area.id);
    return 0;
  }
  
  let count = area.cameras.length;
  
  // 递归计算子区域的设备数量
  const childAreas = getChildAreas();
  for (const childArea of childAreas) {
    count += getTotalDeviceCount(childArea);
  }
  
  return count;
};
</script> 
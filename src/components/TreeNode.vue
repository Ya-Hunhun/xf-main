<template>
  <div class="mb-1">
    <!-- 区域节点 -->
    <div 
      class="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer group"
      @click="$emit('toggle-node', area.id.toString())"
    >
      <i class="fa-solid text-xs w-4 mr-2 text-gray-500" :class="expandedNodes.has(area.id.toString()) ? 'fa-chevron-down' : 'fa-chevron-right'"></i>
      <i class="fa-solid fa-layer-group mr-2" :class="getAreaIconColor(level)"></i>
      <span class="text-sm">{{ area.groupName }}</span>
      <span class="ml-auto text-xs text-gray-400">({{ area.cameras.length }})</span>
      
      <!-- 文件夹操作按钮 -->
      <div class="flex items-center space-x-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
            @click.stop="$emit('add-camera',area.id)"
            class="opacity-0 group-hover:opacity-100 p-1 text-blue-600 hover:bg-blue-100 rounded transition-all"
            title="添加摄像头"
          >
          <i class="fa-solid fa-plus text-xs"></i>
        </button>
        <button 
          @click.stop="$emit('delete-folder', area)"
          class="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
          title="删除文件夹"
        >
          <i class="fa-solid fa-trash text-xs"></i>
        </button>
      </div>
    </div>
    
    <!-- 展开时显示内容 -->
    <div v-if="expandedNodes.has(area.id.toString())" class="ml-4">
      <!-- 子文件夹（递归） -->
      <TreeNode 
        v-for="childArea in getChildAreas()" 
        :key="childArea.id"
        :area="childArea"
        :level="level + 1"
        :device-tree-areas="deviceTreeAreas"
        :expanded-nodes="expandedNodes"
        :selected-device="selectedDevice"
        :search-text="searchText"
        @add-camera="$emit('add-camera',$event)" 
        @select-device="$emit('select-device', $event)"
        @add-device-to-monitor="$emit('add-device-to-monitor', $event)"
        @toggle-node="$emit('toggle-node', $event)"
        @delete-folder="$emit('delete-folder', $event)"
        @delete-device="$emit('delete-device', $event)"
      />
      
      <!-- 当前区域的设备 -->
      <div 
        v-for="device in filteredDevices(getCameraData())" 
        :key="device.id"
        class="flex items-center p-2 border-l-4 border-blue-50  hover:bg-blue-50 rounded cursor-pointer  group "
        :class="selectedDevice?.id === device.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''"
        @click="$emit('select-device', device)"
      >
        <!-- 摄像头状态 -->
        <i class="fa-solid fa-video text-xs mr-3 ml-2" :class="device.status === 'online' ? 'text-green-500' : 'text-gray-400'"></i>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-gray-800 truncate">{{ device.name }}</div>
          <!-- <div class="text-xs text-gray-500">{{ device.ip }}</div> -->
        </div>
        <div class="flex items-center space-x-1">
          <!-- 摄像头状态-->
           <div 
            class="w-2 h-2 rounded-full"
            :class="{
              'bg-green-500': device.status === 'online',
              'bg-gray-400': device.status === 'offline'
            }"
          ></div>
          <button 
            @click.stop="$emit('add-device-to-monitor',device)"
            class="opacity-0 group-hover:opacity-100 p-1 text-blue-600 hover:bg-blue-100 rounded transition-all"
            title="添加到监控"
          >
            <i class="fa-solid fa-plus text-xs"></i>
          </button>
          <button 
            @click.stop="$emit('delete-device', device)"
            class="opacity-0 group-hover:opacity-100 p-1 text-red-600 hover:bg-red-50 rounded transition-all"
            title="删除设备"
          >
            <i class="fa-solid fa-trash text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Camera {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: 'online' | 'offline' | 'alarm';
  ip?: string;
  temperature?: string;
  humidity?: string;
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

interface TreeNodeProps {
  area: DeviceArea;
  level: number;
  deviceTreeAreas: DeviceArea[];
  expandedNodes: Set<string>;
  selectedDevice?: Camera | null;
  searchText: string;
}

const props = defineProps<TreeNodeProps>();

defineEmits<{
  'add-camera':[ selectId:number];
  'select-device': [device: Camera];
  'add-device-to-monitor': [device: Camera];
  'toggle-node': [nodeId: string];
  'delete-folder': [area: DeviceArea];
  'delete-device': [device: Camera];
}>();

const filteredDevices = (devices: Camera[]) => {
  if (!props.searchText) return devices;
  return devices.filter(device => 
    device.name.toLowerCase().includes(props.searchText.toLowerCase()) ||
    device.ip!.includes(props.searchText)
  );
};

const getCameraData = ()=>{
  const tem:any = props.area.cameras

  // console.log(tem,'========props.area.cameras=======')

  // console.log(props.searchText,'========props.searchText=========')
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

const getChildAreas = () => {
  getCameraData()
  return props.area?.children;
};  

const getAreaIconColor = (level: number) => {
  const colors = ['text-green-600', 'text-yellow-600', 'text-purple-600', 'text-pink-600', 'text-indigo-600'];
  return colors[level % colors.length];
};
</script> 
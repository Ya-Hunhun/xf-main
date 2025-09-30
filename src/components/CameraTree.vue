<template>
  <div :class="isCollapsed ? 'w-16' : 'w-80'"
    class="bg-white border-r border-gray-200 flex flex-col transition-all duration-300">
    <!-- 头部 -->
    <div :class="isCollapsed ? 'p-2' : 'p-4'" class="border-b border-gray-200">
      <!-- 展开状态的头部 -->
      <div v-if="!isCollapsed">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-800">摄像头树</h2>
          <div class="flex items-center space-x-2">
            <button @click="$emit('add-node')"
              class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="添加区域">
              <i class="fa-solid fa-plus text-sm"></i>
            </button>
            <button @click="toggleCollapse"
              class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="收起">
              <i class="fa-solid fa-compress text-sm"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- 收起状态的头部 -->
      <div v-else class="flex justify-center">
        <button @click="toggleCollapse"
          class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="展开">
          <i class="fa-solid fa-expand text-sm"></i>
        </button>
      </div>
    </div>

    <!-- 收起状态的设备树内容 -->
    <div v-if="isCollapsed" class="flex-1 p-1 overflow-y-auto">
      <div class="flex flex-col items-center space-y-1">
        <!-- 递归显示所有层级的区域 -->
        <CollapsedAreaNode v-for="area in props.deviceTreeAreas"
          :key="area.id"
          :area="area"
          :level="0"
          :device-tree-areas="deviceTreeAreas"
          @add-device-to-monitor="$emit('add-device-to-monitor', $event)" />
      </div>
    </div>

    <!-- 展开状态的设备树内容 -->
    <div v-else class="flex-1 p-4 overflow-y-auto">
      <!-- 监控中心根节点 -->
      <div class="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer mb-2" @click="toggleNode('root')">
        <i class="fa-solid text-xs mr-2 text-gray-500 w-4 text-center "
          :class="expandedNodes.has('root') ? 'fa-chevron-down' : 'fa-chevron-right'"></i>
        <i class="fa-solid fa-building mr-2 text-blue-600"></i>
        <span class="text-sm font-medium">监控中心</span>
      </div>  

      <!-- 区域节点（层级显示） -->
      <div v-if="expandedNodes.has('root')" class="ml-4">
        <TreeNode v-for="area in props.deviceTreeAreas"
          :key="area.id"
          :area="area"
          :level="0"
          :device-tree-areas="deviceTreeAreas"
          :expanded-nodes="expandedNodes"
          :selected-device="selectedDevice"
          :search-text="searchText"
          @add-camera="emit('add-camera',$event)" 
          @select-device="$emit('select-device', $event)"
          @add-device-to-monitor="$emit('add-device-to-monitor', $event)"
          @toggle-node="$emit('toggle-node', $event)"
          @delete-folder="$emit('delete-folder', $event)" 
          @delete-device="$emit('delete-device', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TreeNode from './TreeNode.vue';
import CollapsedAreaNode from './CollapsedAreaNode.vue';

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
  parentId?: string; // 父节点ID，支持嵌套结构
  children?: DeviceArea[]; // 子文件夹（可选，用于层级显示）
}

interface Props {
  deviceTreeAreas: DeviceArea[];
  expandedNodes: Set<string>;
  selectedDevice?: Camera | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'add-node': [];
  'add-camera':[ selectId:number];
  'select-device': [device: Camera];
  'add-device-to-monitor': [device: Camera];
  'toggle-node': [nodeId: string];
  'delete-folder': [area: DeviceArea];
  'delete-device': [device: Camera];
}>();

const searchText = ref('');
const isCollapsed = ref(false);

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const toggleNode = (nodeId: string) => {
  emit('toggle-node', nodeId);
};

// filteredDevices 函数已移除，因为在当前实现中未使用

// 获取根级别的区域（没有父节点的）

// const getRootAreas = () => {
  
// console.log(props.deviceTreeAreas, '===============deviceTreeAreas============')
//   return props.deviceTreeAreas.filter(area => {
//     // 确保area存在且有必要的属性
//     if (!area || !area.cameras) {
//       console.warn('发现无效的区域数据:', area);
//       return false;
//     }
//     return !area.parentId;
//   });
// };

// getChildAreas 函数已移除，因为在当前实现中未使用

</script>

<style scoped>
/* 组件样式 */
</style>
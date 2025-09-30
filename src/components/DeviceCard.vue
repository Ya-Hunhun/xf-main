<template>
  <div class="device-card">
    <div class="card-header">
      <div>
        <span 
          class="status-dot" 
          :style="{ backgroundColor: getStatusColor(device.status) }"
        ></span>
        <span class="device-name">{{deviceTypes[Number(device.type)-1]?.deviceTypeName}}-{{ device.model }}</span>
      </div>
    </div>
    <div class="device-id">序列号: {{ device.serialNumber }}</div>
    <div class="device-ip">网关ID: {{ device.gatewayId || '-' }}</div>
    <div class="device-meta">
      <span>IMEI: {{ device.imei || '-' }}</span>
    </div>
    <div class="device-meta">
      <span>厂商：{{ device.manufacturer }}</span>
    </div>
    <div class="device-meta">
      <span>安装区域：{{ device.address || '未安装' }}</span>
    </div>
    <div class="action-buttons">
      <button class="el-button tooltip" data-tooltip="编辑" @click="handleEdit">
        <svg class="el-icon" viewBox="0 0 1024 1024">
          <path d="M257.7 752c2 0 4-.2 6-.5L431.9 722c2-.4 3.9-1.3 5.3-2.8l423.9-423.9c3.9-3.9 3.9-10.2 0-14.1L694.9 114.9c-1.9-1.9-4.4-2.9-7.1-2.9s-5.2 1-7.1 2.9L256.8 538.8c-1.5 1.5-2.4 3.3-2.8 5.3l-29.5 168.2c-1.9 11.1 1.5 21.9 9.4 29.8 6.6 6.4 15.6 9.9 25.1 9.9z"></path>
        </svg>
      </button>
      <button class="el-button tooltip" data-tooltip="删除" @click="handleDelete">
        <svg class="el-icon" viewBox="0 0 1024 1024">
          <path d="M360 184h-8c4.4 0 8-3.6 8-8v8h304v-8c0 4.4 3.6 8 8 8h-8v72h72v-80c0-35.3-28.7-64-64-64H352c-35.3 0-64 28.7-64 64v80h72v-72zm504 72H160c-17.7 0-32 14.3-32 32v32c0 4.4 3.6 8 8 8h60.4l24.7 523c1.6 34.1 29.8 61 63.9 61h454c34.2 0 62.3-26.8 63.9-61l24.7-523H888c4.4 0 8-3.6 8-8v-32c0-17.7-14.3-32-32-32zM731.3 840H292.7l-24.2-512h487l-24.2 512z"></path>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import type { Device, DeviceType } from '../api/device/type'

// Props 定义
const props = defineProps<{
  device: Device
  deviceTypes:DeviceType[]
}>()

// Events 定义
const emit = defineEmits<{
  edit: [device: Device]
  delete: [device: Device]
}>()

// 获取状态颜色
const getStatusColor = (status: string) => {
  switch (status) {
    case '1':
      return '#52c41a'
    case '0':
      return '#ff4d4f'
    case 'null':
      return '#d9d9d9'
    default:
      return '#d9d9d9'
  }
}

// 事件处理
const handleEdit = () => {
  emit('edit', props.device)
}

const handleDelete = () => {
  emit('delete', props.device)
}
</script>

<style scoped>
.device-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
  min-height: 280px;
}

.device-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-header > div {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #52c41a;
}

.device-name {
  font-size: 18px;
  font-weight: 600;
  color: #262626;
}

.device-id {
  color: #8c8c8c;
  font-size: 13px;
  margin-bottom: 6px;
}

.device-ip {
  color: #595959;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 16px;
}

.device-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #8c8c8c;
  font-size: 14px;
  margin-bottom: 10px;
}

.device-meta:last-of-type {
  margin-bottom: 20px;
}

.device-meta .el-icon {
  fill: #8c8c8c;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: auto;
}

.el-button {
  padding: 8px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.el-button:first-child:hover {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.el-button:last-child:hover {
  border-color: #ef4444;
  background-color: #fef2f2;
}

.el-button .el-icon {
  width: 16px;
  height: 16px;
  fill: #6b7280;
  transition: fill 0.3s ease;
}

.el-button:first-child:hover .el-icon {
  fill: #3b82f6;
}

.el-button:last-child:hover .el-icon {
  fill: #ef4444;
}

/* Tooltip 样式 */
.tooltip {
  position: relative;
}

.tooltip:hover::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 10px;
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  font-size: 12px;
  border-radius: 4px;
  white-space: nowrap;
  z-index: 1000;
  margin-bottom: 6px;
}

.tooltip:hover::before {
  content: '';
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 4px solid transparent;
  border-top-color: rgba(0, 0, 0, 0.8);
  z-index: 1000;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .device-card {
    padding: 20px;
    min-height: 240px;
  }
  
  .device-name {
    font-size: 16px;
  }
  
  .action-buttons {
    justify-content: center;
    margin-top: 20px;
  }
}
</style>
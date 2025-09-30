<template>
    <div class="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all p-6 cursor-pointer transform hover:-translate-y-1 "
    @click="handleRoute(route)">
      <!-- 上半部分 -->
      <div class="flex items-start justify-between">
        <div>
          <p class="text-gray-500 text-sm">{{ title }}</p>
          <h3 class="text-2xl font-bold mt-1 text-gray-800">{{ value }}</h3>
          <!-- <p v-if="trendText" :class="[trendColor, 'text-sm mt-2 flex items-center']">
            <i v-if="trendIcon" :class="[trendIcon, 'mr-1']"></i> {{ trendText }}
          </p> -->
        </div>
        <div v-if="icon" :style="iconStyle" class="w-12 h-12 rounded-full flex items-center justify-center">
          <i :class="[icon, iconColor, 'text-xl']"></i>
        </div>
      </div>
      <!-- 下半部分 -->
      <div v-if="detailLabel" class="mt-4 pt-4 border-t border-gray-100">
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-500">{{ detailLabel }}</span>
          <span :class="[detailValueColor, 'text-xs font-medium']">{{ detailValue }}</span>
        </div>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { computed } from 'vue';
  import { useRouter } from 'vue-router';

  const props = defineProps({
    // 主要信息
    title: {
      type: String,
      required: true,
    },
    value: {
      type: [String, Number],
      required: true,
    },
    // 趋势信息
    trendText: String,
    trendIcon: String,
    trendColor: {
      type: String,
      default: 'text-gray-600',
    },
    // 右上角图标
    icon: String,
    iconColor: {
      type: String,
      default: 'text-gray-600',
    },
    iconBgColor: {
      type: String,
      default: 'rgba(156, 163, 175, 0.1)', // 默认浅灰色
    },
    // 底部详情
    detailLabel: String,
    detailValue: [String, Number],
    detailValueColor: {
      type: String,
      default: 'text-gray-800',
    },
    route:String
  });

  const iconStyle = computed(() => {
    return {
      backgroundColor: props.iconBgColor,
    };
  });

  const router = useRouter()
  const handleRoute = ( route:any) =>{
    router.push(route);
  }
  </script>
  
  <style scoped>
  /* 使用 Tailwind CSS 自定义值，确保这些类名在 tailwind.config.js 中是可用的 */
  .shadow-card {
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05);
  }
  .shadow-card-hover:hover {
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  }
  </style>
  
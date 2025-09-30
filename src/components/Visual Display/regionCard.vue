<template>
  <dv-border-box13
    class="mt-4 transition-all duration-300 hover:shadow-lg hover:shadow-[#04eef1]/5"
    :color="['#80f7fd', '#2c6c78']"
    backgroundColor="rgba(7, 31, 35, 0.5)"
  >
    <div class="p-4 md:p-6 h-[300px] flex flex-col">
      <!-- 标题栏 -->
      <h3 class="text-lg md:text-xl font-semibold text-white mb-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i class="fa fa-layer-group text-[#04eef1] transition-transform duration-300 hover:scale-110"></i>
          <span>区域列表</span>
        </div>
      </h3>

      <!-- 列表容器：关键！添加relative，确保表头z-index生效 -->
      <div 
        class="flex-1 overflow-y-auto backdrop-blur-sm transition-all duration-300 hover:shadow-xl 
               scrollbar-thin scrollbar-thumb-[#04eef133] scrollbar-track-[#0b0f16] scrollbar-thumb-hover:[#04eef155]
               rounded-lg border border-[#1f2937]/50 bg-[#071f23]/20 relative"
      >
        <!-- 空状态 -->
        <div v-if="props.regions.length === 0" class="flex flex-col items-center justify-center h-full py-8 text-gray-400">
          <div class="w-12 h-12 rounded-full bg-[#04eef1]/10 flex items-center justify-center mb-3 transition-transform duration-300 hover:scale-110">
            <i class="fa-solid fa-map-location-dot text-xl text-[#04eef1]/60"></i>
          </div>
          <span class="text-sm">当前暂无区域数据</span>
          <span class="text-xs mt-1 text-gray-500">请先添加区域或检查数据连接</span>
        </div>

        <!-- 表格容器：有数据时显示 -->
        <div v-else class="w-full">
          <!-- 1. 固定表头：关键样式！sticky+top+z-index+背景不透明 -->
          <div class="sticky top-0 z-20 grid grid-cols-12 gap-2 px-4 py-3 
                      bg-[#0b0f16]/95 border-b border-[#1f2937] 
                      shadow-sm shadow-black/20"
          >
            <!-- 区域名称列：与内容列宽度严格对齐 -->
            <div class="col-span-4 md:col-span-3 text-xs font-medium text-[#04eef1]/80 flex items-center pl-1">
              <i class="fa-solid fa-map-marker-alt mr-2"></i>
              名称
            </div>
            <!-- 区域编码列：与内容列隐藏逻辑一致 -->
            <div class="hidden md:flex col-span-3 text-xs font-medium text-[#04eef1]/80 items-center">
              <i class="fa-solid fa-hashtag mr-2"></i>
              编码
            </div>
            <!-- 区域描述列：与内容列宽度严格对齐 -->
            <div class="col-span-5 md:col-span-3 text-xs font-medium text-[#04eef1]/80 items-center">
              <i class="fa-solid fa-file-alt mr-2"></i>
              简介
            </div>
            <!-- 状态列：与内容列宽度严格对齐 -->
            <div class="col-span-3 md:col-span-3 text-xs font-medium text-[#04eef1]/80 flex items-center justify-end pr-1">
              状态
            </div>
          </div>

          <!-- 2. 表格内容：与表头列宽严格对应 -->
          <div class="divide-y divide-[#1f2937]/50">
            <div 
              v-for="region in props.regions"
              :key="region.id"
              class="grid grid-cols-12 gap-2 px-4 py-3.5 items-center transition-all duration-300 
                     hover:bg-[#0f151e]/60 hover:translate-x-[2px] cursor-pointer group"
              :class="region.id === selectedRegionId ? 'selected' : ''"
              @click.stop="handleRegionClick(region.id)"
            >
              <!-- 区域名称：col-span与表头一致 -->
              <div class="col-span-4 md:col-span-3 flex items-center pl-1 gap-2">
                <i class="fa-solid fa-map-marker-alt text-[#04eef1] w-4 text-center transition-transform duration-300 group-hover:translate-x-[2px]"></i>
                <div class="min-w-0">
                  <p class="text-sm font-medium text-white truncate">
                    {{ region.groupName || '未命名区域' }}
                  </p>
                  <p class="text-xs text-gray-400 mt-0.5 md:hidden truncate">
                    编码：{{ region.areaCode || '未知' }}
                  </p>
                </div>
              </div>

              <!-- 区域编码：隐藏逻辑与表头一致 -->
              <div class="hidden md:flex col-span-3 text-sm text-gray-300">
                {{ region.areaCode || '未知编码' }}
              </div>

              <!-- 区域描述：col-span与表头一致 -->
              <div class="col-span-5 md:col-span-3">
                <p class="text-sm text-gray-400 line-clamp-1" title="{{ region.groupDescription || '暂无描述信息' }}">
                  {{ region.groupDescription || '暂无描述信息' }}
                </p>
              </div>

              <!-- 状态：col-span与表头一致，对齐方式一致 -->
              <div class="col-span-3 md:col-span-3 flex items-center justify-end pr-1">
                <div
                  class="text-xs px-2.5 py-0.75 rounded-full bg-[#04eef122] border border-[#04eef155] text-[#04eef1] 
                         transition-all duration-300 group-hover:bg-[#04eef133] group-hover:scale-105"
                >
                  正常
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </dv-border-box13>
</template>

<script setup lang="ts">
import { ref ,watch} from 'vue';

interface Props {
  selectArea:number;
  regions: any[];
}

const emit = defineEmits<{
  (e: 'get-area', regionId: number): void;
}>();

const props = defineProps<Props>();

const selectedRegionId = ref(11)

const handleRegionClick = (regionId: number) => {
  selectedRegionId.value = selectedRegionId.value === regionId ? 11 : regionId
  emit('get-area', regionId);
};


watch(
  () => props.selectArea,
  (newVal) => {
    selectedRegionId.value = newVal
  }
)
</script>

<style scoped>
/* 滚动条样式：确保滚动区域美观 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: #0b0f16;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb {
  background: #04eef133;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #04eef155;
}

/* 修复Grid布局在小屏幕下的对齐问题 */
@media (max-width: 767px) {
  .grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
  /* 小屏幕下表头增加下阴影，增强与内容的区分 */
  .sticky.top-0 {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

/* 防止表头文字选中：避免滚动时误操作 */
.sticky.top-0 * {
  user-select: none;
  -webkit-user-select: none;
}

/* 确保容器盒模型正确：避免内边距导致宽度溢出 */
* {
  box-sizing: border-box;
}

/* 选中项高亮样式：与主题色呼应，增强辨识度 */
.selected {
  background-color: rgba(4, 238, 241, 0.08); /* 浅青色背景，比hover更深 */
  border-left: 2px solid #04eef1; /* 左侧主题色边框，明确标识选中 */
  transform: translateX(2px); /* 与hover保持一致的偏移，增强连贯感 */
}

/* 选中项 hover 时不覆盖高亮样式（可选，避免重复偏移） */
.selected:hover {
  background-color: rgba(4, 238, 241, 0.12); /* 选中+hover时背景稍深 */
}

</style>
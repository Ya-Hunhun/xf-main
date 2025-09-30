<template>
    <div class="bg-gray-50 rounded-2xl p-6 shadow-inner transition-all duration-500 animate-fadeIn">
        <!-- 选中的租户信息（扩大显示） -->
        <div
            class="mb-8 bg-white rounded-xl p-6 border border-gray-200 shadow-md transform transition-all duration-300 hover:shadow-lg">
            <div class="flex flex-col md:flex-row items-start">
                <!-- 租户图标/首字母 -->
                <div
                    class="w-20 h-20 rounded-xl bg-blue-100 flex items-center justify-center text-5xl font-bold text-blue-600 mb-4 md:mb-0 md:mr-6">
                    {{ selectedTenant.tenantName?.charAt(0) }}
                </div>

                <!-- 租户详情 -->
                <div class="flex-1">
                    <h2 class="text-2xl font-semibold text-gray-800">{{ selectedTenant.tenantName }}</h2>
                    <p class="text-gray-600 mt-2">企业简介：{{ selectedTenant.description || '暂无详细描述' }}</p>

                    <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="flex items-center text-gray-500">
                            <i class="fa fa-users mr-2 text-blue-500"></i>
                            <span>成员数量: {{ selectedTenant.memberCount || '未知' }}</span>
                        </div>
                        <div class="flex items-center text-gray-500">
                            <i class="fa fa-building mr-2 text-blue-500"></i>
                            <span>创建时间: {{ selectedTenant.createTime || '未知' }}</span>
                        </div>
                        <div class="flex items-center text-gray-500">
                            <i class="fa fa-calendar-check-o mr-2 text-blue-500"></i>
                            <span>到期时间: {{ selectedTenant.expireTime || '永久' }}</span>
                        </div>
                        <div class="flex items-center text-gray-500">
                            <i class="fa fa-server mr-2 text-blue-500"></i>
                            <span>系统数量: {{ systems.length }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 系统应用选择区域 -->
        <div>
            <h3 class="text-xl font-semibold text-gray-700 mb-5 flex items-center">
                <i class="fa fa-th-large mr-2 text-blue-500"></i>
                可用系统应用
            </h3>

            <!-- 系统应用卡片列表 -->
            <div class="flex">
                <!-- 系统应用卡片 -->
                <div v-for="system in systems" :key="system.id"
                    class="m-2 bg-white rounded-xl border border-gray-200 overflow-hidden cursor-pointer transition-all duration-300 group relative"
                    :class="[
                        'hover:shadow-lg hover:border-blue-300',
                        selectedSystemId === system.id
                            ? 'border-2 border-blue-500 shadow-md bg-blue-50 scale-105 z-10'
                            : 'hover:scale-[1.02]'
                    ]" @click="selectedSystemId = system.id">
                    <!-- 系统图标区域 - 所有状态都显示 -->
                    <div class="h-24 bg-gradient-to-r" :class="system.colorClass || 'from-blue-50 to-blue-100'">
                        <div class="h-full flex items-center justify-center">
                            <i :class="system.icon"
                                class="text-4xl transition-transform duration-300 group-hover:scale-110"
                                :style="{ color: system.iconColor || '#3B82F6' }"></i>
                        </div>
                    </div>

                    <!-- 系统信息区域 - 根据状态显示不同内容 -->
                    <div class="p-4 transition-all duration-300" :style="{
                        maxHeight: selectedSystemId === system.id ? '200px' : 'auto'
                    }">
                        <!-- 名称 - 所有状态都显示 -->
                        <h4
                            class="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors text-center md:text-left">
                            {{ system.name }}
                        </h4>

                        <!-- 悬停时显示的信息 -->
                        <div class="mt-3 overflow-hidden transition-all duration-300" :style="{
                            maxHeight: selectedSystemId === system.id ? '150px' : (isHovered[system.id] ? '120px' : '0'),
                            opacity: selectedSystemId === system.id ? 1 : (isHovered[system.id] ? 1 : 0),
                            transform: selectedSystemId === system.id ? 'translateY(0)' : (isHovered[system.id] ? 'translateY(0)' : 'translateY(10px)')
                        }">
                            <!-- 状态标签 -->
                            <div class="flex justify-center md:justify-between items-center mb-2">
                                <span class="text-xs px-2 py-0.5 rounded-full"
                                    :class="system.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'">
                                    {{ system.status === 'online' ? '运行中' : '维护中' }}
                                </span>
                            </div>

                            <!-- 描述 - 仅选中时显示 -->
                            <p v-if="selectedSystemId === system.id"
                                class="text-sm text-gray-500 mb-3 transition-opacity duration-300">
                                {{ system.description || '无详细描述' }}
                            </p>

                            <!-- 系统信息标签 -->
                            <div class="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
                                <span class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                    版本: {{ system.version || '1.0' }}
                                </span>
                                <span class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                    <i class="fa fa-user-o mr-1"></i>{{ system.userCount || '0' }}人使用
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 没有系统应用时显示 -->
                <div v-if="systems.length === 0"
                    class="col-span-full flex flex-col items-center justify-center p-10 text-center bg-white rounded-xl border border-gray-200">
                    <i class="fa fa-folder-open-o text-5xl text-gray-300 mb-4"></i>
                    <h4 class="text-gray-500 font-medium">暂无可用系统应用</h4>
                    <p class="text-sm text-gray-400 mt-2 max-w-md">该企业暂无关联的系统应用，请联系管理员添加</p>
                </div>
            </div>

            <!-- 确认选择按钮 -->
            <div class="mt-8 flex justify-between">
                <button class="px-6 py-2.5 rounded-xl font-medium text-white shadow-md transition-all duration-200
                bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700
                disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed flex items-center"
                    @click="handleBack">
                    <i class="fa fa-arrow-left mr-2"></i>
                    <span>{{ '返回企业选择' }}</span>
                </button>

                <button class="px-6 py-2.5 rounded-xl font-medium text-white shadow-md transition-all duration-200
                bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700
                disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed flex items-center"
                    :disabled="!selectedSystemId || loading" @click="handleEnterSystem">
                    <i v-if="loading" class="fa fa-spinner fa-spin mr-2"></i>
                    <span>{{ loading ? '进入中...' : '进入系统' }}</span>
                    <i class="fa fa-arrow-right ml-2"></i>
                </button>


            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';

// 定义组件props
const props = defineProps({
    // 选中的租户信息
    selectedTenant: {
        type: Object,
        required: true,
        default: () => ({})
    },
    // 该租户下的系统列表
    systems: {
        type: Array,
        default: () => []
    },
    // 加载状态
    loading: {
        type: Boolean,
        default: false
    }
});

// 定义组件 emits
const emit = defineEmits(['back', 'enter-system']);


const systems = ref([
    {
        id: 1,
        name: "智慧安防系统",
        description: "提供实时监控、入侵检测与报警联动的综合安防解决方案。",
        version: "2.3.1",
        userCount: 128,
        status: "online", // 运行中
        icon: "fa fa-shield", // FontAwesome 图标类
        iconColor: "#16A34A", // 绿色
        colorClass: "from-green-50 to-green-100"
    },
    {
        id: 2,
        name: "设备管理平台",
        description: "支持设备远程管理、固件升级与运行状态监控。",
        version: "1.8.0",
        userCount: 76,
        status: "offline", // 维护中
        icon: "fa fa-cogs",
        iconColor: "#F59E0B", // 橙色
        colorClass: "from-yellow-50 to-yellow-100"
    },
    {
        id: 3,
        name: "设备管理平台",
        description: "支持设备远程管理、固件升级与运行状态监控。",
        version: "1.8.0",
        userCount: 76,
        status: "offline", // 维护中
        icon: "fa fa-cogs",
        iconColor: "#F59E0B", // 橙色
        colorClass: "from-yellow-50 to-yellow-100"
    },
    {
        id: 4,
        name: "设备管理平台",
        description: "支持设备远程管理、固件升级与运行状态监控。",
        version: "1.8.0",
        userCount: 76,
        status: "offline", // 维护中
        icon: "fa fa-cogs",
        iconColor: "#F59E0B", // 橙色
        colorClass: "from-yellow-50 to-yellow-100"
    }
]);

// 响应式变量
const selectedSystemId = ref(null);

// 方法定义
const handleBack = () => {
    emit('back');
};

const handleEnterSystem = () => {
    if (selectedSystemId.value) {
        const selectedSystem = props.systems.find(sys => sys.id === selectedSystemId.value);
        emit('enter-system', {
            tenant: props.selectedTenant,
            system: selectedSystem
        });
    }
};

// 监听租户变化，重置选中的系统
watch(
    () => props.selectedTenant,
    () => {
        selectedSystemId.value = null;
    }
);


// 响应式变量
const isHovered = ref({}); // 跟踪每个卡片的悬停状态

// 处理悬停状态
const handleMouseEnter = (id) => {
  if (selectedSystemId.value !== id) { // 选中状态不触发悬停效果
    isHovered.value[id] = true;
  }
};

const handleMouseLeave = (id) => {
  if (selectedSystemId.value !== id) {
    isHovered.value[id] = false;
  }
};
</script>

<style scoped>
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* 确保卡片在选中时有足够空间展示全部内容 */
.scale-105 {
  transform: scale(1.05);
}

/* 为卡片添加悬停和选中的动画过渡 */
.group {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 修复选中状态下的层级问题 */
.z-10 {
  z-index: 10;
}
</style>

<template>
  <div>
    <!-- 地图背景 -->
    <div class="relative bg-[#2c6c78] w-screen h-screen">
      <!-- 地图 -->
      <div ref="mapEl" class="w-full h-full"></div>

      <!-- 蒙版 -->
      <div
       class="absolute inset-0 pointer-events-none" style="
          background: rgba(0,0,0,0.6); /* 黑色半透明 */
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);

          -webkit-mask-image: radial-gradient(
            ellipse 700px 500px at center,
            transparent 20%,
            black 100%
          );
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: center;
          -webkit-mask-size: cover;

          mask-image: radial-gradient( 
            ellipse 700px 500px at center,
            transparent 20%,
            black 100%
          );
          mask-repeat: no-repeat;
          mask-position: center;
          mask-size: cover;
        "></div>

        <div class="absolute top-10 right-6 z-30 flex items-center gap-3">
          <button 
            class="flex items-center justify-center w-10 h-10 rounded-lg
                  bg-[#0f151e]/80 border border-[#04eef1]/30 text-[#04eef1] 
                  hover:bg-[#04eef1]/20 hover:border-[#04eef1]/60 hover:scale-105 
                  active:scale-95 transition-all duration-200 shadow-lg shadow-black/30
                  backdrop-blur-sm"
            @click="handleBack"
            title="返回控制面板"
          >
            <i class="fa-solid fa-house text-sm"></i>
          </button>

          <div class="flex items-center justify-center px-4 py-2 rounded-lg
                      bg-[#0f151e]/80 border border-[#04eef1]/30 text-white
                      shadow-lg shadow-black/30 backdrop-blur-sm">
            <span class="text-sm font-medium" id="current-datetime">
              {{ currentDatetime }}
            </span>
          </div>
        </div>
    </div>
    
    <!-- 顶部 -->
    <div class="absolute top-1 left-1/2 -translate-x-1/2 ">
      <headerCard  />
    </div>

    <!-- 右侧 -->
    <div v-if="camera" class="absolute  top-4 left-4 ">
      <!-- 设备列表 -->
      <deviceCard :devices="devices!" />
      <!-- 报警列表 -->
      <alarmCard />
    </div>

    <!-- 右侧 -->

    <!-- <div class="absolute top-30 right-100 w-70 h-40">
      <newAlarm></newAlarm>
    </div> -->

    <div v-if="camera" class="absolute top-4 right-4 w-90">
      <!-- 视频播放 -->
      <videoCard  :camera="camera" />
      <!-- 数据监测图表 -->
      <chartCard :selectArea="selectArea" />

      <!-- 区域列表 -->
      <regionCard
        :selectArea="selectArea"
        :regions="regions" 
        @get-area="getArea"
        />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, onUnmounted } from 'vue'
import { getRegion as getRegionApi } from '@/api/region/regin'
import AMapLoader from '@amap/amap-jsapi-loader'
import deviceCard from '@/components/Visual Display/deviceCard.vue'
import alarmCard from '@/components/Visual Display/alarmCard.vue'
import headerCard from '@/components/Visual Display/headerCard.vue'
import videoCard from '@/components//Visual Display/videoCard.vue'
import chartCard from '@/components/Visual Display/chartCard.vue'
import regionCard from '@/components/Visual Display/regionCard.vue'
import { getCameraData } from '@/api/cameratree/cameratree'
import { region } from '@/api/region/type'
import { useEnvStore } from '@/store/environment'
import { useRouter } from 'vue-router';

// 退出大屏处理函数
const router = useRouter()
const handleBack = async() => {
  router.push('/dashboard')
};

//时间显示器
const currentDatetime = ref('');

// 格式化日期时间
const formatDatetime = () => {
  const date = new Date();
  // 补零工具函数
  const padZero = (num: number) => num.toString().padStart(2, '0');
  
  // 日期部分：2024年09月23日
  const year = date.getFullYear();
  const month = padZero(date.getMonth() + 1); // 月份0-11，需+1
  const day = padZero(date.getDate());
  // 星期映射：0-6 → 周日-周六
  const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const week = weekMap[date.getDay()];
  
  // 时间部分：15:30:45
  const hours = padZero(date.getHours());
  const minutes = padZero(date.getMinutes());
  const seconds = padZero(date.getSeconds());
  
  // 组合格式：2024年09月23日 15:30:45 周一
  return `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds} ${week}`;
};

// 初始化 + 定时更新时间
let timeTimer: NodeJS.Timeout | null = null;


// 标点数据接口
interface MarkerItem {
  id: number
  lat: number
  lng: number
  title?: string
}
//设备
interface Device {
  id: number
  type: string
  serialNumber: string
  status: string
  alarm?: boolean
}
//摄像头
interface Camera {
  id: number;
  title: string;
  sn: string;
  status: 'online' | 'offline' | 'alarm' | 'empty';
  area: string;
  imageUrl?: string;
  videoUrl?: string;
  currentTime?: string;
  alarmMessage?: string;
  offlineTime?: string;
}

//获取设备
const devices = ref<Device[]>()
const envStore = useEnvStore()
const getDevices = () =>{
  devices.value = envStore.devices.filter(d => d.bindGroupId === selectArea.value)
}

//获取选定区域
const selectArea = ref()
//从区域列表获取选定区域
const getArea = (id: number) => {
  selectArea.value = id
}

//获取摄像头信息
const camera = ref<Camera>()

//获取选定区域摄像头信息
const getCamera = async () => {
  try{
    const res: any = await getCameraData({ groupId: selectArea.value })
    if(res){
      camera.value = {
        id: res[0].id,
        title: res[0].cameraName,
        sn: res[0].cameraSn,
        status: 'online',
        area: res[0].cameraGroupId
      }
      // console.log(camera.value,'获取摄像头信息成功')
    }else{
      console.log('获取摄像头信息失败')
    }
  }catch(error){
    camera.value = {
      id: NaN,
      title: '',
      sn: '',
      status: 'empty',
      area: ''
    }
    console.log(error)
  }
}
//获取区域列表数据
const regions = ref<region[]>([])

const getRegion = async () => {
  try {
    const res = await getRegionApi({ cameraGroupName: '' })
    if (res) {
      regions.value = res
    }
  } catch (error) {
    console.warn(error, '获取区域列表数据失败')
  }
}

//转换为地图标点格式
const getMarkersData = () =>{
  const markers:MarkerItem[] = []
  regions.value.map(r =>{
    const exits = markers.find(m => m.id === r.id) 
    if(!exits){
      markers.push({
        id:r.id,
        title:r.groupName,
        lat:Number(r.latitude),
        lng:Number(r.longitude)
      })
    }
  })

  return markers
}



//渲染背景地图
const props = defineProps<{ markers?: MarkerItem[] }>()
const mapEl = ref<HTMLDivElement | null>(null)
let map: AMap.Map | null = null
let amapMarkers: AMap.Marker[] = []
let chinaBounds: AMap.Bounds | null = null // 中国边界（后续在地图加载后定义）

// 跟踪当前选中的地图标点（实例 + ID）
const currentSelectedMarker = ref<AMap.Marker | null>(null);
const currentSelectedMarkerId = ref<number>();


// 判断点是否在中国境内（添加在addMarkers函数之前）
function isPointInChina(lnglat: [number, number]): boolean {
  // 检查是否已定义中国边界
  if (!chinaBounds) return false;
  return chinaBounds.contains(lnglat);
}

/**
 * 更新标点样式
 * @param marker 要更新的标点实例
 * @param isSelected 是否选中
 * @param markerId 标点ID（用于状态跟踪）
 */
const updateMarkerContent = (
  marker: AMap.Marker, 
  isSelected: boolean, 
  markerId: number 
) => {
  // 1. 生成新样式的内容
  const newContent = createMarkerContent(isSelected);
  // 2. 更新标点内容和偏移量（确保图标中心点与坐标对齐）
  marker.setContent(newContent);
  const offsetSize = isSelected ? 15 : 12; // 选中30px→偏移15px，默认24px→偏移12px
  marker.setOffset(new AMap.Pixel(-offsetSize, -offsetSize));
  // 3. 同步更新选中状态
  if (isSelected) {
    currentSelectedMarker.value = marker;
    currentSelectedMarkerId.value = markerId;
  } else {
    if (currentSelectedMarker.value === marker) {
      currentSelectedMarker.value = null;
      currentSelectedMarkerId.value = NaN;
    }
  }
};

// 创建自定义图标内容
const createMarkerContent = (isSelected:boolean) => {
 const content = document.createElement('div');
  // 样式配置：默认态（青色）、选中态（红色）
  const config = isSelected 
    ? { 
        color: '#ff4d4f',    // 选中色：红色
        size: '30px',        // 选中尺寸：30px
        shadow: '0 0 12px rgba(255,77,79,0.8)', // 选中阴影
        outerRing: true      // 显示选中外圈
      }
    : { 
        color: '#04eef1',    // 默认色：青色
        size: '24px',        // 默认尺寸：24px
        shadow: '0 0 8px rgba(4,238,241,0.6)',  // 默认阴影
        outerRing: false     // 隐藏外圈
      };

  // 图标HTML结构（选中时增加外圈脉动效果）
  content.innerHTML = `
    <div style="position: relative; display: flex; align-items: center; justify-content: center;">
      ${config.outerRing ? `
        <div style="
          position: absolute; 
          width: ${parseInt(config.size) + 12}px; 
          height: ${parseInt(config.size) + 12}px; 
          border: 2px solid ${config.color}; 
          border-radius: 50%; 
          animation: pulse 1.2s infinite;
        "></div>
      ` : ''}
      <i class="fa-solid fa-map-marker-alt" style="
        color: ${config.color}; 
        font-size: ${config.size}; 
        text-shadow: ${config.shadow}; 
        position: relative; 
        z-index: 1;
      "></i>
    </div>
  `;

  // 基础脉动动画（选中时动画更快）
  content.style.animation = isSelected ? 'pulse 1.2s infinite' : 'pulse 2s infinite';
  return content;
};
// 创建脉动动画样式
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.2); opacity: 0.8; }
    100% { transform: scale(1); opacity: 1; }
  }
`;

// 全局悬停信息窗：显示标点详情（如区域名称、设备数量）
let hoverInfoWindow: AMap.InfoWindow | null = null;

// 初始化信息窗（在 onMounted 中地图加载完成后执行）
const initHoverInfoWindow = (_map: AMap.Map) => {
  if (hoverInfoWindow) return;
  hoverInfoWindow = new AMap.InfoWindow({
    offset: new AMap.Pixel(-3, -18), // 信息窗偏移，避免遮挡标点
    content: '', // 内容后续动态填充
    closeWhenClickMap: false, // 点击地图不关闭（仅鼠标离开时关闭）
    // autoMove: true, // 信息窗超出地图范围时自动平移地图
  });
};






//根据区域信息遍历地图标点
function addMarkers(arr: MarkerItem[] = []) {

  if (!map) return;

  //重置选中状态（重新加载标点时清空之前的选中）
  // currentSelectedMarker.value = null;
  currentSelectedMarkerId.value = selectArea.value;

  //销毁信息框
  if (hoverInfoWindow) hoverInfoWindow.close();

  // 移除现有标点
  amapMarkers.forEach(m => map!.remove(m));
  amapMarkers = [];


  // 初始化悬停信息窗（确保地图已加载）
  initHoverInfoWindow(map);

  // 循环创建新标点
  arr.forEach(item => {
    if (isPointInChina([item.lng, item.lat])) {
      // 初始创建“未选中”状态的标点
      const marker = new AMap.Marker({
        position: [item.lng, item.lat],
        title: item.title ?? '未知地点',
        content: createMarkerContent(false), // 默认未选中
        offset: new AMap.Pixel(-12, -12)     // 默认偏移（24px的一半）
      });

      // 🔴 标点点击事件：处理高亮逻辑
      marker.on('click', () => {
        // 步骤1：取消之前选中的标点样式
        if (currentSelectedMarker.value && currentSelectedMarker.value !== marker) {
          updateMarkerContent(
            currentSelectedMarker.value, 
            false, 
            currentSelectedMarkerId.value!
          );
        }
        // 步骤2：切换当前标点的选中状态（点击已选中则取消）
        const isCurrentlySelected = currentSelectedMarker.value === marker;
        selectArea.value = item.id
        updateMarkerContent(marker, !isCurrentlySelected, item.id);
      });

      //添加鼠标悬停事件
      marker.on('mouseover', () => {
        // 若标点已选中，不触发悬停效果（避免冲突）
        if (currentSelectedMarker.value === marker) return;

        // 1. 悬停样式：轻微放大（26px）+ 增强阴影（青色）
        const hoverContent = document.createElement('div');
        hoverContent.innerHTML = `
          <i class="fa-solid fa-map-marker-alt" style="
            color: #04eef1; 
            font-size: 26px; 
            text-shadow: 0 0 10px rgba(4, 238, 241, 0.8);
          "></i>
        `;
        marker.setContent(hoverContent);
        marker.setOffset(new AMap.Pixel(-13, -13)); // 26px尺寸 → 偏移13px（居中）

        // 2. 显示悬停信息窗：填充区域名称、设备数量等信息
        if (hoverInfoWindow) {
          // 匹配当前区域的设备数量（从devices中筛选）
          const areaDeviceCount = envStore.devices?.filter(d => d.bindGroupId === item.id).length || 0;
          
          // 信息窗内容（可根据需求扩展，如“在线设备数”“报警数”）
          const infoContent = `
            <div>
              <p class="font-medium text-[#04eef1]">${item.title ?? '未知区域'}</p>
              <p class="text-gray-300 mt-1">设备总数：${areaDeviceCount} 台</p>
              <p class="text-gray-400 text-xs mt-0.5">点击查看详情</p>
            </div>
          `;

          // 打开信息窗（定位到标点位置）
          hoverInfoWindow.setContent(infoContent);
          hoverInfoWindow.open(map!, marker.getPosition());
        }
      });

      //鼠标离开时
      // marker.on('mouseout', () => {
      //   console.log(currentSelectedMarker.value,'==================鼠标离开===============')
      //   // 若标点已选中，不恢复默认样式（保持选中态）
      //   if (currentSelectedMarker.value === marker) return;

      //   // 1. 恢复标点默认样式
      //   updateMarkerContent(marker, false, item.id);

      //   // 2. 关闭悬停信息窗
      //   if (hoverInfoWindow) hoverInfoWindow.close();
      // });



      // 添加标点到地图
      map!.add(marker);
      amapMarkers.push(marker);
    }
  });

  // 适配标点显示范围
  if (amapMarkers.length > 0) {
    map!.setFitView(amapMarkers, false, [60, 60, 60, 60]);
  }
}

onMounted(async () => {

  //加载基本数据
  await envStore.addDevices()

  getDevices()

  await getCamera()

  await getRegion()

  selectArea.value = 11

  //加载地图数据
  if (!mapEl.value) return

  const AMap = await AMapLoader.load({
    key: '4248a26f6ba7bd8d85b6af4dfd32e3f7', // ✅ 在高德平台申请
    version: '2.0',
    plugins: [], // 可以按需加载插件，比如 ['AMap.Marker']
  })

  chinaBounds = new AMap.Bounds(
    [73.66, 18.16], // 西南角 [经度, 纬度]
    [135.05, 53.55] // 东北角 [经度, 纬度]
  )
  map = new AMap.Map(mapEl.value, {
    zoom: 5,
    center: [116.397428, 39.90923],
    viewMode: '2D',
    mapStyle: 'amap://styles/e7b41ab0bbd33f292ac1482343f5a0ce'
  })


  addMarkers(getMarkersData());
  // 初始渲染时间
  currentDatetime.value = formatDatetime();
  // 每秒更新一次（秒级实时）
  timeTimer = setInterval(() => {
    currentDatetime.value = formatDatetime();
  }, 1000);
})

onUnmounted(() => {
  if (timeTimer) clearInterval(timeTimer);
});

onBeforeUnmount(() => {
  if (map) {
    map.destroy()
    map = null
  }
})

watch(
  () => props.markers,
  (next) => {
    if (!map) return
    if (!next || next.length === 0) {
      amapMarkers.forEach(m => map!.remove(m))
      amapMarkers = []
      return
    }
    addMarkers(next)
  },
  { deep: true }
)

//切换选择区域
watch([selectArea],async () =>{
  await getCamera()
  getDevices()
}) 
</script>

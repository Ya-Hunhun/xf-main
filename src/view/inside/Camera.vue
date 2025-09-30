<template>
  <div>
    <div class="min-h-screen w-full relative overflow-hidden bg-gray-50">
      <div class="p-3 m-3 min-h-[calc(100vh-50px)] p-5 bg-white relative">
        <!-- 页面标题 -->
        <div class="font-medium text-base pl-2 border-l-4 border-[#2667ff] leading-4 h-4 mb-6">
          摄像头管理
        </div>

        <!-- 操作栏 -->
        <div class="operation-container">
          <div class="operation-bar">
            <div class="btn-group">
              <button @click="showAddCameraModal = true" class="el-button primary">新增摄像头</button>
            </div>
            <div class="filter-group">
              <select v-model="searchType"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="sn">SN码</option>
                <option value="name">摄像头名称</option>
                <option value="groupName">区域名称</option>
              </select>
              <input v-model="searchKeyword" type="text" class="el-input"
                :placeholder="searchType === 'sn' ? '请输入摄像头SN' : searchType === 'name' ? '请输入摄像头名称' : '请输入区域名称'"
                />
            </div>
          </div>
        </div>

        <!-- 设备列表内容区域 -->
        <div class="mb-5">
          <!-- 错误提示 -->
          <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {{ error }}
          </div>

          <!-- 加载状态 -->
          <div v-if="loading" class="flex justify-center items-center py-12">
            <div class="text-gray-500">加载中...</div>
          </div>

          <!-- 无数据提示 -->
          <div v-else-if="!loading && Cameras.length === 0" class="flex justify-center items-center py-12">
            <div class="text-gray-500">暂无设备数据</div>
          </div>

          <!-- 卡片视图 -->
          <div v-else class="grid grid-cols-3 gap-5">
            <Card v-for="camera in Cameras" :key="camera.id" :camera="camera" @edit="handleEdit"
              @delete="handleDelete" />
          </div>
        </div>

        <!-- 分页器 -->
        <div class="flex items-center justify-between bg-white px-4 py-3 border border-gray-200 rounded-lg">
          <div class="flex items-center">
            <span class="text-sm text-gray-700">
              共 {{ total }} 条记录，每页显示 {{ pageSize }} 条
            </span>
          </div>

          <div class="flex items-center space-x-2">
            <button @click="handleCurrentChange(pageNum - 1)" :disabled="pageNum <= 1"
              class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              上一页
            </button>

            <div class="flex space-x-1">
              <button v-for="page in visiblePages" :key="page" @click="handleCurrentChange(page)" :class="[
                  'px-3 py-1 text-sm border rounded',
                  page === pageNum 
                    ? 'border-[#2E54EB] bg-[#2E54EB] text-white' 
                    : 'border-gray-300 hover:bg-gray-50'
                ]">
                {{ page }}
              </button>
            </div>

            <button @click="handleCurrentChange(pageNum + 1)" :disabled="pageNum >= totalPages"
              class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加模态框 -->
    <div v-if="showAddCameraModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="showAddCameraModal = false; showDropdown = false"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">添加摄像头</h3>
            <button @click="showAddCameraModal = false" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">摄像头名称</label>
              <input v-model="newCamera.cameraName" type="text" placeholder="请输入节点名称"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备用户名</label>
              <input v-model="newCamera.username" type="text" placeholder="请输入设备用户名"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备密码</label>
              <input v-model="newCamera.password" type="text" placeholder="请输入设备密码"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备类型</label>
              <input v-model="newCamera.cameraType" type="text" placeholder="请输入设备类型"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备SN</label>
              <input v-model="newCamera.cameraSn" type="text" placeholder="请输入设备SN"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">所属区域</label>
              <!-- 自定义下拉框 -->
              <div class="relative w-full">
                <!-- 搜索输入框 -->
                <input v-model="searchWord" type="text" placeholder="输入区域名称搜索"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  @focus="showDropdown = true" />

                <!-- 下拉选项 -->
                <ul v-if="showDropdown"
                  class="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-md max-h-60 overflow-y-auto mt-1">
                  <li v-for="node in filteredNodes" :key="node.id" @click="node.isCamera ? handleSelect(node.id) : null"
                    class="flex justify-between items-center px-3 py-2 text-sm cursor-pointer hover:bg-gray-100" :class="{
                      'text-gray-400 cursor-not-allowed': !node.isCamera,
                      'pl-6': node.level > 0
                    }">
                    <span>
                      {{ '　'.repeat(node.level || 0) }}{{ node.name }}
                    </span>
                    <span v-if="!node.isCamera" class="text-xs text-red-400">
                      已存在摄像头
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="flex justify-end space-x-3 mt-6">
            <button @click="showAddCameraModal = false; showDropdown = false"
              class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              取消
            </button>
            <button @click="addCamera()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              添加摄像头
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑模态框 -->
    <div v-if="showEditCameraModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-black opacity-50" @click="showAddCameraModal = false"></div>

        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">编辑摄像头</h3>
            <button @click="showEditCameraModal = false" class="text-gray-400 hover:text-gray-600">
              <i class="fa-solid fa-times"></i>
            </button>
          </div>

          <div class="space-y-4">

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">摄像头名称</label>
              <input v-model="newCamera.cameraName" type="text" placeholder="请输入节点名称"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备用户名</label>
              <input v-model="newCamera.username" type="text" placeholder="请输入设备用户名"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备密码</label>
              <input v-model="newCamera.password" type="text" placeholder="请输入设备密码"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">所属区域</label>
              <div class="relative w-full">
                <!-- 搜索输入框 -->
                <input v-model="searchWord" type="text" placeholder="输入区域名称搜索"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  @focus="showDropdown = true"
                  @blur="handleBlur"
                  />

                <!-- 下拉选项 -->
                <ul v-if="showDropdown"
                  class="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-md max-h-60 overflow-y-auto mt-1">
                  <li v-for="node in filteredNodes" :key="node.id" @click="node.isCamera ? handleSelect(node.id) : null"
                    class="flex justify-between items-center px-3 py-2 text-sm cursor-pointer hover:bg-gray-100" :class="{
                      'text-gray-400 cursor-not-allowed': !node.isCamera,
                      'pl-6': node.level > 0
                    }">
                    <span>
                      {{ '　'.repeat(node.level || 0) }}{{ node.name }}
                    </span>
                    <span v-if="!node.isCamera" :class="selectedArea !== node.name? 'text-xs text-red-400':'text-xs text-green-400'">
                      {{selectedArea !== node.name? '已存在摄像头':'当前绑定区域'}}
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备类型</label>
              <input v-model="newCamera.cameraType" type="text" placeholder="请输入设备类型"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">设备SN</label>
              <input v-model="newCamera.cameraSn" type="text" placeholder="请输入设备SN"
                class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            </div>

            <div v-if="isHaikan">
                <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">是否订阅摄像头</label>
                <div class="flex items-center">
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input v-model="newCamera.isSubscribed" type="checkbox" 
                          class="sr-only peer">
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    <!-- <span class="ml-3 text-sm text-gray-700">{{ newCamera.isSubscribed ? '已订阅' : '未订阅' }}</span> -->
                  </label>
                </div>
            </div>
          </div>
          <div class="flex justify-end space-x-3 mt-6">
            <button @click="showEditCameraModal = false"
              class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              取消
            </button>
            <button @click="confirmEdit()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              确认编辑
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getCameraDetail, getCameraList, getCameraTree, getSubscribeAlarmStatus, subscribeAlarmBySn, unsubscribeAlarmBySn, updateCamera } from '@/api/cameratree/cameratree'
import { CameraList, DeviceArea } from '@/api/cameratree/type'
import Card from '@/components/Card.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { 
  addCamera as addCameraApi,
  deleteCamera as deleteCameraApi
} from '../../api/cameratree/cameratree';
import { use4916CameraStore } from '@/store/4916camera';
import { useEnvStore } from '@/store/environment';
interface camera{
    id:number,
    cameraName:string,
    cameraType:string,
    cameraSn:string,
    cameraGroupId:number
    isLive?:string
}

interface newcamera{
    cameraName:string,
    username:string,
    password:string,
    cameraType:string,
    cameraSn:string,
    cameraGroupId:string
    isSubscribed?:boolean
}

const loading = ref(false)
const error = ref()
const Cameras = ref<camera[]>([])
const selectCameraId = ref()

//筛选
const envStore = useEnvStore()
// const isLive = ref()
const searchType = ref<"sn" | "name" | "groupName">("name")
const searchKeyword = ref('')

//页码
const total = ref()
const pageSize = ref(6)
const pageNum = ref(1)
const totalPages = ref()

//表单
const showAddCameraModal = ref(false);// 控制添加摄像头模态框
const showEditCameraModal = ref(false)// 控制编辑摄像头模态框
const deviceTreeAreas = ref<DeviceArea[]>([]);
const newCamera = ref<newcamera>({
  cameraName:'',
  username:'',
  password:'',
  cameraType:'',
  cameraSn:'',
  cameraGroupId:'',
  isSubscribed:false
})

const cameraStore = use4916CameraStore()

//重置表单
const resetForm = () => {
  newCamera.value = {
    cameraName: '',
    username: '',
    password: '',
    cameraType: '',
    cameraSn: '',
    cameraGroupId: ''
  }
  searchWord.value = ''
}

//下拉框组件
// 模拟区域数据
const searchWord = ref()
const selectedArea = ref()

// 过滤节点
const filteredNodes = computed(() => {
  if (!searchWord.value) return areaUncamera()
  return areaUncamera().filter(node =>
    node.name.includes(searchWord.value)
  )
})

// 选择
const handleSelect = (nodeId: string) => {
  searchWord.value = areaUncamera().find(n => n.id === nodeId)?.name || ""
  showDropdown.value = false
}

// 控制下拉显示
const showDropdown = ref(false)

const handleBlur = () => {
  // 延迟关闭，避免 blur 触发在 click 之前
  setTimeout(() => {
    showDropdown.value = false
  }, 150)
}

//删除摄像头
const handleDelete = async (camera:camera) =>{
  try {
    // 确认删除
    if (!confirm(`确定要删除设备 "${camera.cameraName}" 吗？`)) {
      return;
    }

    console.log(`删除设备: ${camera.cameraName ,camera.id}`);

    // 从监控列表中移除
    cameraStore.removeCameraBySn(camera.cameraSn);
    console.log(`设备 ${camera.cameraName} 已从监控列表中移除`);

    // 调用API删除设备节点
    const response = await deleteCameraApi({
      id: camera.id,
    });

    if (response) {
      // 重新加载摄像头树数据
      await loadCameraTree();
      await loadCamera();

      // 如果是选中的设备，清除选中状态
      if (selectCameraId.value?.sn === camera.cameraSn) {
        selectCameraId.value = null;
      }

      console.log(`设备 ${camera.cameraName} 已删除成功`);
    } else {
      alert(response || '删除设备失败');
    }
  } catch (error) {
    console.error('删除设备失败:', error);
    alert('删除设备失败，请重试');
  }
}

//编辑摄像头
const isHaikan = ref(false)
const beforeSubscribed = ref()

const handleEdit = async (camera:camera) =>{
  try{
    selectCameraId.value = camera.id
    const c = await getCameraDetail({id:camera.id})
    newCamera.value = {
      cameraName: c.cameraName,
      username: c.username,
      password: c.password,
      cameraType: c.cameraType,
      cameraSn: c.cameraSn,
      cameraGroupId: c.cameraGroupId
    }

    searchWord.value = envStore.areas.find(a => a.Id === Number(newCamera.value.cameraGroupId))?.address
    selectedArea.value = searchWord.value
    if(c.cameraType === '海康'){
      try{
        isHaikan.value = true
        const res = await getSubscribeAlarmStatus({sn:c.cameraSn})
        if(res){
          newCamera.value.isSubscribed = res
          beforeSubscribed.value = res
        }
      }catch(error){
        console.log(error,'获取海康摄像头订阅状态失败')
      }
    }else{
      isHaikan.value = false
    }
    showEditCameraModal.value = true
  }catch(error){
    console.log('获取摄像头信息失败')
  }
}

const confirmEdit = async () =>{
  try{
    const res = await updateCamera({id: selectCameraId.value,...newCamera.value})

    const isChange = newCamera.value.isSubscribed !== beforeSubscribed.value
    if(isChange && newCamera.value.isSubscribed === true){
      const Subscribe = await subscribeAlarmBySn({sn:newCamera.value.cameraSn})
      if(Subscribe){
        console.log('订阅摄像头成功')
      }else{
        console.log('订阅摄像头失败')
      }
    }else if(isChange && newCamera.value.isSubscribed === false){
      const unSubscribe = await unsubscribeAlarmBySn({sn:newCamera.value.cameraSn})
      if(unSubscribe){
        console.log('取消订阅摄像头成功')
      }else{
        console.log('取消订阅摄像头失败')
      }
    }

    if(res){
      showEditCameraModal.value = false
      loadCamera()
      console.log('数据更新成功')
    }
  }catch(error){
    console.log('数据更新失败')
  }
}

//添加摄像头
const addCamera = async () => {

  newCamera.value.cameraGroupId = filteredNodes.value.find(c => c.name === searchWord.value)!.id
  if (!newCamera.value.cameraSn) {
    alert('请填写完整的设备信息');
    return;
  }

  // 检查SN是否已存在（在所有区域中）
  const existingDevice = deviceTreeAreas.value.some(area =>
    area.cameras.some((camera: { sn: string; }) => camera.sn === newCamera.value.cameraSn)
  );
  
  if (existingDevice) {
    alert('该设备SN已存在');
    return;
  }
  

  // 调用API添加设备节点
  const response = await addCameraApi({
    username: newCamera.value.username,
    password: newCamera.value.password,
    cameraName: newCamera.value.cameraName,
    cameraType: newCamera.value.cameraType,
    cameraSn: newCamera.value.cameraSn,
    cameraGroupId: newCamera.value.cameraGroupId,
    isLive:'1'
  });

  if (response) {
    // 重新加载摄像头树数据
    await loadCamera();
    await loadCameraTree()
    console.log(`设备 ${newCamera.value.cameraName} 已添加成功`);
  } else {
    alert('添加设备失败');
    return;
  }
}

//获取未添加摄像头区域
const areaUncamera = () =>{
  const result: Array<{ id: string; name: string; level: number;isCamera:boolean}> = [];
  const flatten = (areas: DeviceArea[], level: number = 0) => {
    areas.forEach(area => {
      result.push({
        id: area.id,
        name: area.groupName,
        level,
        isCamera:area.cameras.length === 0
      });

      // 递归处理子区域
      if (area.children) {
        flatten(area.children, level + 1);
      }
    }); 
  };
  // 从根区域开始处理
  flatten(deviceTreeAreas.value);
  return result;
}

//加载摄像头
const loadCamera = async () =>{
  loading.value = true

  try{
    const params:CameraList= {
      pageNum:pageNum.value,
      pageSize:pageSize.value,
      // isLive: isLive.value,
    }

    //筛选条件
    if (searchKeyword.value) {
      params[searchType.value] = searchKeyword.value
    }

    const res = await getCameraList(params)

    if(res){
      Cameras.value = res.records
      total.value = res.total
      totalPages.value = Math.ceil(res.total / pageSize.value)
    }
  }catch(error){
    console.log(error)
  }finally {
    loading.value = false
  }
}

//加载区域信息
const loadCameraTree = async () => {
  try {
    console.log('🌲 开始加载摄像头树数据...');
    const response = await getCameraTree();
    console.log('🌲 API响应:', response);
    if (response) {
      // 处理API返回的数据，确保类型匹配
      console.log('开始筛选数据')
      const processedData: DeviceArea[] = response.map((area: any) => ({
        id: area.id,
        groupName: area.groupName,
        cameras: area.cameras || [],
        parentId: area.parentId || undefined, // 将null或空字符串转换为undefined
        nodeType: "folder",
        createTime: area.createTime,
        updateTime: area.updateTime,
        children: area.children
      }));

      deviceTreeAreas.value = processedData;
      console.log('🌲 摄像头树数据加载成功:', processedData);
    }
    else {
      console.error('❌ 加载摄像头树数据失败:', response);
    }
  } catch (error) {
    console.error('❌ 加载摄像头树数据失败:', error);
  }
};

//页码
const handleCurrentChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    pageNum.value = page
  }
}

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, pageNum.value - 2)
  const end = Math.min(totalPages.value, pageNum.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

onMounted( async ()=>{
  if(envStore.globalSearch){
    Cameras.value[0] = await getCameraDetail({id:Number(envStore.globalSearch)})
    envStore.globalSearch = ''
  }
  else{
    await loadCamera()
  }
  await loadCameraTree()

})

let debounceTimer: number | null = null

watch(() =>showAddCameraModal.value , () => {
  if (showAddCameraModal.value === true ) {
    resetForm()
  }

})

watch(() =>[searchKeyword , pageNum ], () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  debounceTimer = window.setTimeout(() => {
    loadCamera()
  }, 400) // 等待 400ms 再触发
},{ deep: true })

</script>

<style scoped>
/* 确保下拉菜单在正确的层级显示 */
.relative {
  position: relative;
}

/* 下拉菜单高优先级显示 */
.z-50 {
  z-index: 50 !important;
}



/* 平滑过渡效果 */
.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* 顶部操作栏白色容器 */
.operation-container {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;
}

/* 顶部操作栏 */
.operation-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.btn-group {
  display: flex;
  gap: 15px;
}

/* 增大按钮尺寸 */
.el-button {
  padding: 10px 20px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 15px;
}

.el-button.primary {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.el-button.success {
  background-color: #13c2c2;
  color: #fff;
  border-color: #13c2c2;
}

.el-button.danger {
  background-color: #ff4d4f;
  color: #fff;
  border-color: #ff4d4f;
}

.el-button:hover {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 15px;
}

.el-select {
  padding: 8px 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  background-color: #fff;
  font-size: 15px;
}

.el-input {
  padding: 8px 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  width: 220px;
  font-size: 15px;
}

.el-input::placeholder {
  color: #c0c4cc;
}

.el-button.search {
  border-left: none;
  border-radius: 0 8px 8px 0;
  color: #1890ff;
  border-color: #dcdfe6;
  padding: 8px 15px;
  background-color: #fff;
}

.el-icon {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

/* 标签筛选栏 - 分两行显示 */
.tab-container {
  padding-top: 12px;
  border-top: 1px solid #f0f2f5;
}

.tab-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.el-tag {
  padding: 6px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  cursor: pointer;
  background-color: #fff;
  transition: all 0.3s;
  font-size: 14px;
}

.el-tag.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.el-tag:hover:not(.active) {
  background-color: #f5f7fa;
}

/* 单个设备时的下拉菜单特殊样式 */
.single-device {
  /* 确保下拉菜单完全可见 */
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: 0;
  margin: 0 !important;
  max-height: none;
  /* 增加z-index确保在最顶层 */
  z-index: 9999 !important;
}
</style>
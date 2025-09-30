<template>

<div>
  <div class="min-h-screen w-full relative overflow-hidden bg-gray-50">
    <div class="p-3 m-3 min-h-[calc(100vh-50px)] p-5 bg-white relative">
      <!-- 页面标题 -->
      <div class="font-medium text-base pl-2 border-l-4 border-[#2667ff] leading-4 h-4 mb-6">
        区域管理
      </div>
      
      <!-- 操作栏 -->
      <div class="operation-container">
        <div class="operation-bar">
          <div class="btn-group">
            <button @click="addDevice" class="el-button primary">新增区域</button>
          </div>
          <div class="filter-group">
            <input 
              v-model="searchKeyword" 
              type="text" 
              class="el-input" 
              placeholder="请输入区域名称"
              @input="handleSearch"
            />
          </div>
        </div>
      </div>

      <!-- 设备列表内容区域 -->
      <div>
        <!-- 错误提示 -->
        <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {{ error }}
        </div>
        
        <!-- 加载状态 -->
        <div v-if="loading" class="flex justify-center items-center py-12">
          <div class="text-gray-500">加载中...</div>
        </div>
        
        <!-- 无数据提示 -->
        <div v-else-if="!loading &&  buildTree(regions).length === 0" class="flex justify-center items-center py-12">
          <div class="text-gray-500">暂无设备数据</div>
        </div>

        <!-- 列表视图 -->
        <div v-else class="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <!-- 表头 -->
          <div class="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-4 py-3">
            <div class="grid grid-cols-10 gap-2 text-sm font-semibold text-gray-700">
              <div class="col-span-1 text-center"></div>
              <div class="col-span-2 text-center">区域名称</div>
              <div class="col-span-2 text-center">类型</div>
              <div class="col-span-3 text-center">详细地址</div>
              <div class="col-span-2 text-center">操作</div>
            </div>
          </div>

          <!-- 列表内容 -->
          <div class="divide-y divide-gray-200">
            <AreaRow
              v-for="(area, index) in regions"
              :key="area.id"
              :area="area"
              :index="index"
              :level="0"
              :expanded="expanded"
              @toggle-children="toggleChildren"
              @show-detail="showDetail"
              @handle-edit="HandleEdit"
              @handle-delete="deleteNode"
            />
          </div>
        </div>
      </div>
    </div>
  </div>


  <!-- 添加区域模态框 -->
  <div v-if="showAddNodeModal" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen px-4">
      <div class="fixed inset-0 bg-black opacity-50" @click="showAddNodeModal = false"></div>

      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-800">添加区域</h3>
          <button @click="showAddNodeModal = false" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times"></i>
          </button>
        </div>

        <div class="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4 ">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">区域名称</label>
            <input v-model="newNode.name" type="text" placeholder="请输入节点名称"
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组区域编码</label>
            <input v-model="newNode.areaCode" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组类型</label>
            <input v-model="newNode.type" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">经度</label>
            <input v-model="newNode.longitude" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组地址</label>
            <input v-model="newNode.address" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>


          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">纬度</label>
            <input v-model="newNode.latitude" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组描述</label>
            <input v-model="newNode.groupDescription" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              {{ newNode.type === 'device' ? '所属区域' : '父文件夹' }}
            </label>
            <select v-model="newNode.parentGroupId"
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option value="">监控中心</option>
              <option v-for="node in getSelectableParentNodes()" :key="node.id" :value="node.id">
                {{ '　'.repeat(node.level || 0) }}{{ node.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="flex justify-end space-x-3 mt-6">
          <button @click="showAddNodeModal = false"
            class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
            取消
          </button>
          <button @click="addNode"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            添加区域
          </button>
        </div>
      </div>
    </div>
  </div>


  <!-- 编辑区域模态框 -->
  <div v-if="showEditNodeModal" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen px-4">
      <div class="fixed inset-0 bg-black opacity-50" @click="showEditNodeModal = false"></div>

      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-800">编辑区域</h3>
          <button @click="showEditNodeModal = false" class="text-gray-400 hover:text-gray-600">
            <i class="fa-solid fa-times"></i>
          </button>
        </div>

        <div class="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4 ">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">区域名称</label>
            <input v-model="newNode.name" type="text" placeholder="请输入节点名称"
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组区域编码</label>
            <input v-model="newNode.areaCode" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组类型</label>
            <input v-model="newNode.type" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">经度</label>
            <input v-model="newNode.longitude" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组地址</label>
            <input v-model="newNode.address" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>


          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">纬度</label>
            <input v-model="newNode.latitude" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分组描述</label>
            <input v-model="newNode.groupDescription" type="text" placeholder=""
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              {{ newNode.type === 'device' ? '所属区域' : '父文件夹' }}
            </label>
            <select v-model="newNode.parentGroupId"
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option value="">监控中心</option>
              <option v-for="node in getSelectableParentNodes()" :key="node.id" :value="node.id">
                {{ '　'.repeat(node.level || 0) }}{{ node.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="flex justify-end space-x-3 mt-6">
          <button @click="showEditNodeModal = false"
            class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
            取消
          </button>
          <button @click="EditNode()"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            编辑区域
          </button>
        </div>
      </div>
    </div>
  </div>


</div>

  
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { DeviceArea } from '@/api/cameratree/type'
import {
  deleteNode as deleteNodeApi,
  addNode as addNodeApi,
  getCameraTree,
  updateCameraTree,
} from '@/api/cameratree/cameratree'
import AreaRow from '@/components/AreaRow.vue'
import { getRegion } from '@/api/region/regin'
import { region } from '@/api/region/type'
import { watch } from 'vue'

// 使用API中的Device类型定义

//api数据获取
const deviceTreeAreas = ref<any>([])
const regions = ref<region[]>([])

// 响应式数据
const selectArea = ref()
const searchKeyword = ref('')
const loading = ref(true)
const error = ref('')
const showAddNodeModal = ref(false); // 控制添加节点模态框
const showEditNodeModal = ref(false); // 控制编辑节点模态框


//添加区域表单信息
const newNode = ref({
  name: '',
  areaCode:'',
  type: '',
  longitude:'',
  latitude:'',
  address:'',
  groupDescription:'',
  parentGroupId: ''
});
//搜索区域
const handleSearch = ()=>{

}


//新增区域
const addNode = async () => {
  if (!newNode.value.name || !newNode.value.type) {
    alert('请填写完整的节点信息');
    return;
  }

  try {
    // 添加文件夹节点（新区域）
    const folderName = newNode.value.name.trim();

    // 调用API添加文件夹节点
    const response = await addNodeApi({
      groupName: newNode.value.name,
      areaCode: newNode.value.areaCode,
      type: newNode.value.type,
      longitude: newNode.value.longitude,
      latitude: newNode.value.latitude,
      address: newNode.value.address,
      groupDescription: newNode.value.groupDescription,
      parentGroupId: newNode.value.parentGroupId || undefined
    });

    if (response) {
      // 重新加载摄像头树数据
      await getAreas();

      alert(`区域 ${folderName} 已添加成功`);
    } else {
      alert(response || '添加文件夹失败');
      return;
    }

    // 重置表单
    newNode.value = {
      name: '',
      areaCode:'',
      type: '',
      longitude:'',
      latitude:'',
      address:'',
      groupDescription:'',
      parentGroupId: ''
    };

    showAddNodeModal.value = false;
    console.log('节点添加成功');
  } catch (error) {
    console.error('添加节点失败:', error);
    alert('添加节点失败，请重试');
  }
};

//编辑区域
const HandleEdit = (area:any) =>{
  showEditNodeModal.value = true
  
  selectArea.value = area.id
  // 初始化表单
  newNode.value = {
    name: area.groupName,
    areaCode: area.areaCode,
    type: area.type,
    longitude:area.longitude,
    latitude:area.latitude,
    address:area.address,
    groupDescription:area.groupDescription,
    parentGroupId: area.parentGroupId || ''
  };
}
const EditNode = async () => {
  if (!newNode.value.name || !newNode.value.type) {
    alert('请填写完整的节点信息');
    return;
  }

  try {
    // 编辑文件夹节点（新区域）
    const folderName = newNode.value.name.trim();

    // 调用API编辑文件夹节点
    const response = await updateCameraTree({
      id:selectArea.value,
      groupName: newNode.value.name,
      areaCode: newNode.value.areaCode,
      type: newNode.value.type,
      longitude: newNode.value.longitude,
      latitude: newNode.value.latitude,
      address: newNode.value.address,
      groupDescription: newNode.value.groupDescription,
      parentGroupId: Number(newNode.value.parentGroupId) || undefined
    });

    if (response) {
      // 重新加载摄像头树数据
      await getAreas();
      
      showEditNodeModal.value = false;

      console.log(`区域 ${folderName} 已编辑成功`);
    } else {
      alert(response || '编辑区域失败');
      return;
    }
    console.log('节点添加成功');
  } catch (error) {
    console.error('添加节点失败:', error);
    alert('添加节点失败，请重试');
  }
};

//删除区域
const deleteNode = async (area: any) => {
  try {
    // 确认删除
    if (!confirm(`确定要删除文件夹 "${area.groupName}" 吗？此操作将删除该文件夹及其所有子项。`)) {
      return;
    }

    console.log(`删除文件夹: ${area.groupName}`);

    // 调用API删除文件夹节点
    const response = await deleteNodeApi({
      id: Number(area.id)
    });

    if (true) {
      // 重新加载摄像头树数据
      await getAreas();
      // 从展开节点中移除
      expanded.value.delete(Number(area.id));

      console.log(`文件夹 ${area.groupName} 已删除成功`);
    } else {
      alert(response.message || '删除文件夹失败');
    }
  } catch (error) {
    console.error('删除文件夹失败:', error);
    alert('删除文件夹失败，请重试');
  }
};

//搜索区域


// 当前展开的区域ID集合
const expanded = ref<Set<number>>(new Set())

const toggleChildren = (id: number) => {
  if (expanded.value.has(id)) {
    expanded.value.delete(id)
  } else {
    expanded.value.add(id)
  }
}

const showDetail = (area: any) => {
  console.log("查看详情:", area)
  // TODO: 这里可以打开 Drawer 或 Dialog
}


//获取区域信息
const getArea = async()=>{
  loading.value = true
  try{
    const res = await getCameraTree()

    if(res){
      deviceTreeAreas.value = res
      loading.value = false
    }
  }catch (err) {
    error.value = '获取区域信息失败'
    console.error(' 获取区域信息失败:', err)
  }finally{
    loading.value = false
  }
}

// 所有区域完整数据（初始化时加载一次）
const allRegions = ref<region[]>([])

// 获取区域并保存完整数据
const getAreas = async () => {
  loading.value = true
  try {
    const res = await getRegion({
      cameraGroupName: searchKeyword.value
    })

    if (res) {
      // 保存完整数据
      if (!searchKeyword.value) {
        allRegions.value = res
      }

      // 搜索时补齐父节点
      const withParents = addParentNodes(res, allRegions.value)
      regions.value = buildTree(withParents)
    }
  } catch (err) {
    error.value = '获取区域信息失败'
    console.error('获取区域信息失败:', err)
  } finally {
    loading.value = false
  }
}

// 递归追溯父节点
const addParentNodes = (list: region[], all: region[]): region[] => {
  const result = new Map<number, region>()

  const addWithParents = (node: region) => {
    if (result.has(node.id)) return
    result.set(node.id, node)

    if (node.parentGroupId) {
      const parent = all.find(r => r.id === node.parentGroupId)
      if (parent) {
        addWithParents(parent)
      }
    }
  }

  list.forEach(item => addWithParents(item))
  return Array.from(result.values())
}

//转化为树状结构
const buildTree = (list: region[]): region[] => {
  const map = new Map<number, region>()
  const roots: region[] = []

  // 建立映射关系
  list.forEach(item => {
    map.set(item.id, { ...item, children: [] })
  })

  // 组装树
  list.forEach(item => {
    const node = map.get(item.id)!
    if (item.parentGroupId) {
      const parent = map.get(item.parentGroupId)
      if (parent) {
        parent.children!.push(node)
      }
    } else {
      roots.push(node) // 根节点
    }
  })
  return roots
}


//添加区域区域下拉框
const getSelectableParentNodes = () => {
  const result: Array<{ id: string; name: string; level: number }> = [];
  const flatten = (areas: DeviceArea[], level: number = 0) => {
    areas.forEach(area => {
        result.push({
          id: area.id,
          name: area.groupName,
          level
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
};

const addDevice = () => {
  showAddNodeModal.value = true
}


//组件挂载时
onMounted(async () => {

  await getAreas() //获取区域

  await getArea()
})

watch([searchKeyword],async()=>{
  console.log(searchKeyword.value)
  await getAreas() //获取区域
})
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
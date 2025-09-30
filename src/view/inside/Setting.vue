<template>
  <div>
    <main class="flex-1 p-6">
      <!-- 页面标题 -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-gray-900">系统设置</h2>
          <p class="text-gray-400 mt-1">配置和管理系统的各项参数和功能</p>
        </div>
        <div class="mt-4 md:mt-0 flex items-center space-x-3">
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm flex items-center px-4 py-2">
            <i class="fa fa-calendar-o text-gray-400 mr-2"></i>
            <span class="text-sm font-medium text-gray-700">{{ currentDate }}</span>
          </div>
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm flex items-center px-4 py-2">
            <i class="fa fa-clock-o text-gray-400 mr-2"></i>
            <span class="text-sm font-medium text-gray-700">{{ currentTime }}</span>
          </div>
        </div>
      </div>

      <!-- 常规设置 -->
      <div class="bg-white border border-gray-200 rounded-xl p-6 mb-6 overflow-hidden shadow-card">
        <div class="grid grid-cols-2 lg:grid-cols-1 gap-6">
          <div class="bg-gray-50 rounded-xl p-5 border border-gray-200 hover:shadow-lg transition-shadow">
            <h3 class="text-base font-medium text-gray-900 mb-4 flex items-center">
              <i class="fa fa-desktop text-purple-600 mr-2"></i>
              界面设置
            </h3>
            <div class="space-y-4 w-50">
              <div>
                <label class="block text-sm text-gray-500 mb-1">默认视图</label>
                <select v-model="settings.ui.defaultView"
                  class="form-select w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors">
                  <option value="dashboard">控制面板</option>
                  <option value="monitoring">视频监控</option>
                  <option value="alerts">报警管理</option>
                  <option value="analytics">数据分析</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- mqtt管理 -->
        <div class="mt-4 p-4 bg-gray-50 rounded-xl p-5 border border-gray-200 hover:shadow-lg transition-shadow">
          <!-- 输入框 -->
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold">MQTT 主题管理</h2>

            <button @click="addTopic"
              class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-lg shadow-sm disabled:opacity-50"
              :disabled="topics.length >= 5">
              添加
            </button>
          </div>
          <!-- 列表 -->
          <ul class="space-y-3 mt-4">
            <li
              v-for="t in topics"
              :key="t.id"
              class="rounded-xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-all duration-300 p-4 space-y-4 transform hover:-translate-y-1"
            >
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold text-gray-900 flex items-center group">
                  <span class="inline-block w-2 h-2 rounded-full bg-blue-500 mr-2 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  {{ t.topicName }}
                </h3>
                <button
                  class="px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white text-gray-600 hover:border-red-500 hover:text-red-600 hover:bg-red-50 transition"
                  @click="removeTopic(t)"
                >
                  <i class="fa-solid fa-trash mr-1"></i> 删除
                </button>
              </div>

              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <!-- QoS -->
                <div class="flex items-center text-sm text-gray-600 px-3 py-2 rounded-lg">
                  <span class="w-12 font-medium">QoS:</span>
                  <span class="w-10 px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs text-center">
                    {{ t.qos }}
                  </span>
                </div>

                <!-- 状态切换 -->
                <div class="flex items-center text-sm text-gray-600">
                  <span class="mr-2">是否启用:</span>
                  <div class="flex items-center">
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input 
                    @change="debug()"
                    v-model="t.status" type="checkbox" 
                          class="sr-only peer">
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                </div>

                <!-- 描述输入框（占两列） -->
                <div class="sm:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1 transition-colors duration-200 focus-within:text-blue-600">描述:</label>
                  <input
                    v-model="t.description"
                    placeholder="请输入描述"
                    class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-700
                          focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200
                          placeholder-gray-400 bg-gray-50 hover:bg-white"
                  />
                </div>
              </div>

              <!-- 时间信息 -->
              <div class="flex justify-between text-xs text-gray-500 border-t border-gray-100 pt-3 mt-1">
                <span class="flex items-center">
                  <i class="fa fa-clock-o mr-1 text-gray-400"></i>
                  创建: {{ convertToLocalTime(t.createTime!) }}
                </span>
                <span class="flex items-center">
                  <i class="fa fa-refresh mr-1 text-gray-400"></i>
                  更新: {{ convertToLocalTime(t.updateTime!) }}
                </span>
              </div>
            </li>
          </ul>

          <p v-if="topics.length >= 5" class="text-red-500 text-sm">
            已达到上限（5 个主题）
          </p>
        </div>

        <div class="mt-6 flex justify-end">
          <button @click="resetSettings"
            class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg mr-3 hover:bg-gray-300 transition-colors">
            取消
          </button>
          <button @click="saveSettings"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            保存设置
          </button>
        </div>
      </div>

      <!-- 添加主题 -->
      <div v-if="showAddCameraModal" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen px-4">
          <div class="fixed inset-0 bg-black opacity-50" @click="showAddCameraModal = false;"></div>

          <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-800">添加主题</h3>
              <button @click="showAddCameraModal = false" class="text-gray-400 hover:text-gray-600">
                <i class="fa-solid fa-times"></i>
              </button>
            </div>

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">主题名称</label>
                <input v-model="newTopic.topicName" type="text" placeholder="请输入主题名称"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">主题描述</label>
                <input v-model="newTopic.description" type="text" placeholder="请输入主题简介"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              </div>
              <div class="flex items-center text-sm text-gray-600">
                    <span class="mr-2">是否启用:</span>
                    <div class="flex items-center">
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input v-model="newTopic.enabled" type="checkbox" 
                            class="sr-only peer">
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      <!-- <span class="ml-3 text-sm text-gray-700">{{ newTopic.isSubscribed ? '已订阅' : '未订阅' }}</span> -->
                    </label>
                  </div>
                  </div>
            </div>
            <div class="flex justify-end space-x-3 mt-6">
              <button @click="showAddCameraModal = false;"
                class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
                取消
              </button>
              <button @click="handleAddtopic(newTopic)"
                class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                确认添加
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 删除主题 -->
      <div
        v-if="showDeleteModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      >
        <div class="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">确认删除</h3>
          <p class="text-sm text-gray-600 mb-6">
            确定要删除主题
            <span class="font-medium text-red-600">{{ }}</span>
            吗？此操作不可恢复。
          </p>

          <div class="flex justify-end space-x-3">
            <button
              @click="showDeleteModal = false"
              class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              取消
            </button>
            <button
              @click="handleDelete()"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { setDefaultView, getCurrentDefaultView } from '../../router/router'
import { addMqttTopic, deleteMqttTopic, getMqttTopic, updateMqttTopic } from '@/api/mqtttopic/mqtttopic'
import { addmqttTopic, mqttTopic } from '@/api/mqtttopic/type'
import { convertToLocalTime } from '@/utils/auth'
// 时间显示
const currentDate = ref('')
const currentTime = ref('')

// 设置数据
const settings = reactive({
  security: {
    smsEnabled: false
  },
  ui: {
    animations: true,
    defaultView: 'dashboard' as 'dashboard' | 'monitoring' | 'alerts' | 'analytics'
  }
})
// 更新时间
const updateTime = () => {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }

  currentDate.value = now.toLocaleDateString('zh-CN', options)
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour12: false })
}

// 定时器
let timeInterval: NodeJS.Timeout | null = null

// 保存设置
const saveSettings = () => {
  console.log('保存设置:', settings)
  // 这里可以调用API保存设置

  // 保存默认视图设置
  const validViews = ['dashboard', 'monitoring', 'alerts', 'analytics'] as const
  if (validViews.includes(settings.ui.defaultView as any)) {
    setDefaultView(settings.ui.defaultView as 'dashboard' | 'monitoring' | 'alerts' | 'analytics')
  }
  //保存topic设置
  if(topics.value !== oldTopics){
    topics.value.forEach((t, index) => {
      const oldItem = oldTopics[index]
      if (!oldItem) return
      if ( t !== oldItem) {
        changedIds.value.push(t.id)
      }
      oldTopics = JSON.parse(JSON.stringify(topics.value))
    })
  
    handelEdit()
    
    changedIds.value = []
  }

  alert('设置已保存！')
}

// 重置设置
const resetSettings = () => {
  console.log('重置设置')
  // 这里可以重新加载原始设置
}

const topics = ref<mqttTopic[]>([])
const newTopic = ref<addmqttTopic>({
  topicName:'',
  qos:0,
  description:'',
  enabled:''
})
const loading = ref(false)

// 添加主题
const showAddCameraModal = ref(false)

function addTopic() {
  showAddCameraModal.value = true
}

const handleAddtopic = async (data:addmqttTopic) =>{
  try{
    const res = await addMqttTopic(data)

    if(res){
      getTopicList()
      console.log('添加主题成功')
    }else{
      console.log('添加主题请求失败')
    }
  }catch(error){
    console.log('添加主题失败')
  }finally{
  showAddCameraModal.value = false
  }
}

// 删除主题
const showDeleteModal = ref(false)
const selectTopic = ref<mqttTopic>()

function removeTopic(topic: mqttTopic) {
  showDeleteModal.value = true
  selectTopic.value = topic
}

const handleDelete = async () => {
  try{
    if(!selectTopic.value){
      return
    }

    const res = await deleteMqttTopic({mqttTopicId:selectTopic.value.id})

    if(res){
      getTopicList()
      console.log('添加主题成功')
    }else{
      console.log('添加主题请求失败')
    }
  }catch(error){
    console.log('添加主题失败')
  }finally{
    showDeleteModal.value = false
  }
}

//更新主题

const changedIds = ref<number[]>([])
let oldTopics:mqttTopic[]

const handelEdit = ()=>{
    topics.value.map(async (t) =>{
      if(changedIds.value.includes(t.id)){
        try{
          const data = {
            ...t,
            enabled:t.status? '1' : '0'
          }

          const res = await updateMqttTopic(data)

          if(res){
            getTopicList()
            console.log('更新主题成功')
          }else{
            console.log('更新主题请求失败')
          }
        }catch(error){
          console.log('更新主题失败')
        }finally{
          showDeleteModal.value = false
        }
      }
    })


    
}

//获取主题列表
const getTopicList = async () => {
  loading.value = true
  try {
    const res = await getMqttTopic()

    if (res) {
      topics.value = res.map(t => ({
        ...t,
        status: t.enabled === '1' 
      }))
      oldTopics = JSON.parse(JSON.stringify(topics.value))

    } else {
      console.log('获取主题列表请求失败')
    }
  } catch (error) {
    console.log('获取主题列表失败')
  } finally {

    loading.value = false
  }
}

const debug = () => {

  // console.log(t,'===================')
  // console.log(topics.value,'========================')
}

// 生命周期
onMounted(() => {
  getTopicList()
  updateTime()
  timeInterval = setInterval(updateTime, 1000)

  // 加载当前的默认视图设置
  const currentDefaultView = getCurrentDefaultView()
  if (['dashboard', 'monitoring', 'alerts', 'analytics'].includes(currentDefaultView)) {
    settings.ui.defaultView = currentDefaultView as 'dashboard' | 'monitoring' | 'alerts' | 'analytics'
  }
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
    timeInterval = null
  }
})
</script>

<style scoped>
.shadow-card {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}



.form-input,
.form-textarea,
.form-select {
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* 开关样式优化 */
input[type="checkbox"]:checked+div {
  background-color: #3b82f6;
}

/* 滑块样式优化 */
input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

input[type="range"]::-moz-range-thumb {
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* 动画效果 */
.hover\:shadow-lg:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
</style>
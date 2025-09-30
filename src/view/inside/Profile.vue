<template>
  <div class="w-full h-full bg-gray-50 p-6 flex flex-1 flex-col ">
    <h1 class="text-2xl font-bold text-gray-800 mb-6">个人中心</h1>

    <!-- 使用 Flexbox 替代 Grid 进行左右布局 -->
    <div class="flex-grow flex flex-col lg:flex-row gap-6">
      
      <!-- 左侧：头像和信息展示 -->
      <div class="w-full h-full lg:w-1/3 bg-white p-6 rounded-lg shadow-md flex flex-col items-center self-start">
        <div class="relative group w-32 h-32">
          <img :src="avatarPreview || userInfo?.avatar || '/default-avatar.png'" alt="用户头像" 
               class="w-full h-full rounded-full object-cover border-4 border-white shadow-lg">
          <label for="avatarUpload" 
                 class="absolute inset-0 w-full h-full bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <div class="text-center">
              <i class="fa fa-camera text-2xl mb-1"></i>
              <div class="text-xs">{{ uploadingAvatar ? '上传中...' : '更换头像' }}</div>
            </div>
          </label>
          <input type="file" id="avatarUpload" class="hidden" @change="handleAvatarChange" accept="image/*" :disabled="uploadingAvatar">
          
          <!-- 上传进度指示器 -->
          <div v-if="uploadingAvatar" class="absolute inset-0 bg-black bg-opacity-70 rounded-full flex items-center justify-center">
            <div class="text-white text-center">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
              <div class="text-xs">上传中...</div>
            </div>
          </div>
        </div>
        <div class="text-center mt-4">
          <h2 class="text-xl font-semibold text-gray-800">{{ userInfo?.username }}</h2>
          <p class="text-gray-500">{{ userInfo?.role === 'admin' ? '管理员' : '普通用户' }}</p>
        </div>
        <div class="w-full pt-4 mt-4 border-t text-sm text-gray-600 space-y-2">
          <div class="flex justify-between">
            <span class="font-medium">用户名:</span>
            <span>{{ userInfo?.username }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-medium">用户角色:</span>
            <span>{{ userInfo?.role === 'admin' ? '管理员' : '普通用户' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-medium">邮箱:</span>
            <span>{{ userInfo?.email }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-medium">手机号码:</span>
            <span>{{ userInfo?.phone }}</span>
          </div>
        </div>
      </div>

      <!-- 右侧：信息修改区 (Flexbox 布局，确保垂直拉伸) -->
      <div class="w-full lg:w-2/3 bg-white rounded-lg shadow-md flex flex-col">
        <!-- 标签页 -->
        <div class="border-b border-gray-200">
          <nav class="flex -mb-px">
            <button @click="activeTab = 'info'" 
                    :class="['py-4 px-6 font-medium text-sm', activeTab === 'info' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300']">
              修改信息
            </button>
            <button @click="activeTab = 'password'"
                    :class="['py-4 px-6 font-medium text-sm', activeTab === 'password' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300']">
              修改密码
            </button>
          </nav>
        </div>

        <!-- 表单内容：使用自定义 CSS 进行布局 -->
        <form class="form-card" @submit.prevent="handleSubmit">
          <!-- 占据空间的表单字段区域 -->
          <div class="form-content">
            <!-- 修改信息字段 -->
            <div v-if="activeTab === 'info'" class="space-y-4">
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">电子邮箱</label>
                <input type="email" id="email" v-model="form.email" 
                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
              </div>
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">手机号码</label>
                <input type="phone" id="phone" v-model="form.phone" 
                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
              </div>
              <div>
                <label for="username" class="block text-sm font-medium text-gray-700">昵称</label>
                <input type="text" id="username" v-model="form.username"
                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
              </div>
            </div>

            <!-- 修改密码字段 -->
            <div v-if="activeTab === 'password'" class="space-y-4">
              <div>
                <label for="oldPassword" class="block text-sm font-medium text-gray-700">旧密码</label>
                <input type="password" id="oldPassword" v-model="passwordForm.oldPassword"
                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
              </div>
              <div>
                <label for="newPassword" class="block text-sm font-medium text-gray-700">新密码</label>
                <input type="password" id="newPassword" v-model="passwordForm.newPassword"
                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
              </div>
              <div>
                <label for="confirmPassword" class="block text-sm font-medium text-gray-700">确认新密码</label>
                <input type="password" id="confirmPassword" v-model="passwordForm.confirmPassword"
                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
              </div>
            </div>
          </div>
          
          <!-- 始终在底部的按钮区域 -->
          <div class="form-footer">
            <button type="submit" class="submit-button">
              {{ activeTab === 'info'? '保存更改': '确认修改' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '../../store/user'
import { updateUserInfo, updateUserPassword, uploadAvatar } from '../../api/user/user'
import { UpdateUserInfoParams } from '../../api/user/type'

const userStore = useUserStore()
const activeTab = ref('info')
const loading = ref(false)
const uploadingAvatar = ref(false)

// 从 Pinia store 中获取用户信息，并设置为响应式
const userInfo = computed(() => userStore.userInfo)

const form = ref<UpdateUserInfoParams>({
  email: '',
  username: '',
  phone: ''
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const avatarPreview = ref<string | null>(null)

onMounted(() => {
  if (userInfo.value) {
    form.value = {
      email: userInfo.value.email,
      username: userInfo.value.username,
      phone: userInfo.value.phone
    }
  }
})

const handleAvatarChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    const file = input.files[0]
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件')
      return
    }
    
    // 验证文件大小 (限制为5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过5MB')
      return
    }
    
    uploadingAvatar.value = true
    
    try {
      // 先显示预览
    const reader = new FileReader()
    reader.onload = (e) => {
        avatarPreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
      
      // 上传到服务器
      const response = await uploadAvatar(file)
      form.value.phone = response.url
      
      // 自动保存头像
      await handleUpdateUserInfo(false)
      alert('头像上传成功！')
      
    } catch (error: any) {
      console.error('头像上传失败:', error)
      alert(error.message || '头像上传失败，请稍后重试')
      avatarPreview.value = null
    } finally {
      uploadingAvatar.value = false
      // 清空input，允许重新选择相同文件
      input.value = ''
    }
  }
}

const handleSubmit = () => {
    if (activeTab.value === 'info') {
        handleUpdateUserInfo()
    } else {
        handleChangePassword()
    }
}

const handleUpdateUserInfo = async (showSuccessMessage = true) => {
  if (loading.value) return
  loading.value = true
  try {
    const res = await updateUserInfo({
      email: form.value.email,
      username: form.value.username,
      phone: form.value.phone
    })
    if (showSuccessMessage && res) {
    alert('个人信息更新成功')
    }
    userStore.updateLocalUserInfo(form.value)
    avatarPreview.value = null
  } catch (error: any) {
    console.error("更新用户信息失败:", error)
    alert(error.message || '更新失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const handleChangePassword = async () => {
    if (loading.value) return
    loading.value = true
    try {
        if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
            alert('新密码与确认密码不匹配！')
            return;
        }
        await updateUserPassword({
            id: userInfo.value?.id || '',
            oldPassword: passwordForm.value.oldPassword,
            newPassword: passwordForm.value.newPassword
        })
        alert('密码更新成功')
        passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' } // 清空表单
    } catch (err: any) {
        alert(err.message || '密码更新失败')
    } finally {
        loading.value = false
    }
}

</script>

<style scoped>
.form-card {
  display: flex;
  flex-direction: column;
  flex-grow: 1; /* 让表单填满父容器 */
  padding: 1.5rem; /* 24px */
}

.form-content {
  flex-grow: 1; /* 核心：让此区域占据所有可用空间，将 footer 推到底部 */
}

.form-footer {
  padding-top: 1rem; /* 16px */
  display: flex;
  justify-content: flex-start;
}

.submit-button {
  background-color: #165DFF; /* a primary color */
  color: white;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.submit-button:hover {
  background-color: #003ECC; /* A slightly darker shade of primary */
}
</style>

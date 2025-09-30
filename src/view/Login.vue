<template>
   <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
    <!-- 大卡片容器 -->
    <div class="bg-white rounded-3xl shadow-2xl p-8 relative transition-all duration-500"
      :class="isLogin ? 'w-4/5 h-4/5 max-w-5xl' : 'w-full max-w-lg'">
      <!-- 图标和标题 -->
      <div class="flex flex-col items-center text-center mb-8">
        <div class="w-14 h-14 flex items-center justify-center rounded-2xl bg-blue-500 text-white shadow-md">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15 10.5V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4.5l5 5v-13l-5 5z"/>
          </svg>
        </div>
        <h1 class="mt-4 text-2xl font-bold text-gray-800">
          {{ isLogin && !isRegister ? 'XXXXXXXXXXXXX' : (isRegister ? '用户注册' : '智能监控系统') }}
        </h1>
        <p class="text-gray-500 text-sm">
          {{ isRegister ? '创建新账户，开始使用系统' : '安全与效率的守护者' }}
        </p>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg animate-fade-in">
        <p class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>

      <!-- 成功提示 -->
      <div v-if="successMessage" class="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
        <p class="text-sm text-green-600">{{ successMessage }}</p>
      </div>

      <!-- 登录表单 -->
      <form v-if="!isLogin && !isRegister" @submit.prevent="handleLogin">
        <div class="space-y-4">
          <div>
            <label for="username" class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-user text-gray-400"></i>
              </div>
              <input type="text" id="username" v-model="form.username" :disabled="loading"
                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请输入用户名" required>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between">
              <label for="password" class="block text-sm font-medium text-gray-700 mb-1">密码</label>
            </div>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-lock text-gray-400"></i>
              </div>
              <input :type="showPassword ? 'text' : 'password'" id="password" v-model="form.password"
                :disabled="loading"
                class="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请输入密码" required>
              <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
                <button type="button" @click="togglePasswordVisibility" class="text-gray-400 hover:text-gray-600"
                  :disabled="loading">
                  <i :class="showPassword ? 'fa fa-eye-slash' : 'fa fa-eye'"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="flex items-center">
            <input id="remember-me" type="checkbox" v-model="rememberMe" :disabled="loading"
              class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
            <label for="remember-me" class="ml-2 block text-sm text-gray-700">记住我的登录状态</label>
          </div>

          <button type="submit" :disabled="loading || !form.username || !form.password"
            class="w-full bg-primary hover:bg-primary/90 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-all flex items-center justify-center">
            <i v-if="loading" class="fa fa-spinner fa-spin mr-2"></i>
            <i v-else class="fa fa-sign-in mr-2"></i>
            {{ loading ? '登录中...' : '登录系统' }}
          </button>
        </div>

        <!-- 切换到注册 -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            还没有账号？
            <button 
              type="button" 
              @click="switchToRegister"
              class="text-blue-500 hover:text-blue-600 font-medium ml-1 transition-colors"
            >
              立即注册
            </button>
          </p>
        </div>
      </form>

      <!-- 注册表单 -->
      <form v-if="!isLogin && isRegister" @submit.prevent="handleRegister">
        <div class="space-y-4 relative">
          <!-- 用户名输入框 -->
          <div>
            <label for="reg-username" class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-user text-gray-400"></i>
              </div>
              <input 
                type="text" 
                id="reg-username" 
                v-model="registerForm.username" 
                :disabled="loading"
                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请设置用户名（3-20位字符）" 
                required
              >
            </div>
          </div>

          <!-- 手机号输入框 -->
          <div>
            <label for="reg-phone" class="block text-sm font-medium text-gray-700 mb-1">手机号</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-phone text-gray-400"></i>
              </div>
              <input 
                type="tel" 
                id="reg-phone" 
                v-model="registerForm.phoneNumber" 
                :disabled="loading"
                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请输入11位手机号" 
                required
                maxlength="11"
                @input="formatPhoneNumber"
              >
              <!-- 手机号格式错误提示 -->
              <p v-if="registerForm.phoneNumber && !phoneReg.test(registerForm.phoneNumber)" 
                class="absolute -bottom-5 left-0 text-xs text-red-500">
                请输入正确的11位手机号
              </p>
            </div>
          </div>

          <!-- 邮箱输入框 + 验证码发送 -->
          <div>
            <label for="reg-email" class="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
            <div class="relative flex items-center gap-2">
              <div class="relative flex-1">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i class="fa fa-envelope text-gray-400"></i>
                </div>
                <input 
                  type="email" 
                  id="reg-email" 
                  v-model="registerForm.email" 
                  :disabled="loading || isSendingCode"
                  class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                  placeholder="请输入邮箱地址" 
                  required
                >
                <!-- 邮箱格式错误提示 -->
                <p v-if="registerForm.email && !emailReg.test(registerForm.email)" class="absolute -bottom-5 left-0 text-xs text-red-500 mt-1">
                  请输入正确的邮箱格式（如：xxx@xxx.com）
                </p>
              </div>
              <!-- 发送验证码按钮 -->
              <button 
                type="button" 
                :disabled="loading || isSendingCode || !registerForm.email || !emailReg.test(registerForm.email)"
                @click="sendEmailCode"
                class="whitespace-nowrap px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
              >
                <i v-if="isSendingCode" class="fa fa-spinner fa-spin mr-1"></i>
                {{ isSendingCode ? `${countdown}s后重发` : '发送验证码' }}
              </button>
            </div>
          </div>

          <!-- 验证码输入框 -->
          <div>
            <label for="reg-vercode" class="block text-sm font-medium text-gray-700 mb-1">邮箱验证码</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-shield text-gray-400"></i>
              </div>
              <input 
                type="text" 
                id="reg-vercode" 
                v-model="registerForm.emailCode" 
                :disabled="loading"
                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请输入6位验证码" 
                required
                maxlength="6"
                @input="registerForm.emailCode = registerForm.emailCode.replace(/[^0-9]/g, '')"
              >
              <!-- 验证码错误提示 -->
              <p v-if="vercodeCheckStatus === 'error'" class="absolute -bottom-5 left-0 text-xs text-red-500 mt-1">
                {{ vercodeCheckMsg }}
              </p>
            </div>
          </div>

          <!-- 密码输入框 -->
          <div>
            <label for="reg-password" class="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-lock text-gray-400"></i>
              </div>
              <input 
                :type="showRegPassword ? 'text' : 'password'" 
                id="reg-password" 
                v-model="registerForm.password"
                :disabled="loading"
                class="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请设置密码（8-20位，含字母和数字）" 
                required
              >
            </div>

          </div>

          <!-- 确认密码输入框 -->
          <div>
            <label for="reg-confirm-password" class="block text-sm font-medium text-gray-700 mb-1">确认密码</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-lock text-gray-400"></i>
              </div>
              <input 
                :type="showRegPassword ? 'text' : 'password'" 
                id="reg-confirm-password" 
                v-model="registerForm.confirmPassword"
                :disabled="loading"
                class="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请再次输入密码" 
                required
              >
              <!-- 密码一致性提示 -->
              <p v-if="registerForm.confirmPassword && registerForm.password !== registerForm.confirmPassword" 
                class=" absolute -bottom-5 left-0 text-xs text-red-500 mt-1">
                两次输入的密码不一致
              </p>
              <p v-if="registerForm.confirmPassword && registerForm.password === registerForm.confirmPassword" 
                class="absolute -bottom-5 left-0 text-xs text-green-500 mt-1">
                密码一致
              </p>
            </div>
          </div>

          <!-- 注册提交按钮 -->
          <button 
            type="submit" 
            :disabled="loading || !isRegisterFormValid"
            class="w-full bg-primary hover:bg-primary/90 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 mt-6 rounded-lg transition-all flex items-center justify-center"
          >
            <i v-if="loading" class="fa fa-spinner fa-spin mr-2"></i>
            <i v-else class="fa fa-user-plus mr-2"></i>
            {{ loading ? '注册中...' : '创建账户' }}
          </button>
          <!-- 切换到登录 -->
          <div class="text-center">
            <p class="text-sm text-gray-600">
              已有账号？
              <button 
                type="button" 
                @click="switchToLogin"
                class="text-blue-500 hover:text-blue-600 font-medium ml-1 transition-colors"
              >
                立即登录
              </button>
            </p>
          </div>
        </div>
      </form>

      <!-- 租户选择 -->
      <div v-if="isLogin" class="bg-gray-50 rounded-2xl p-6 shadow-inner">
        <h2 class="text-lg font-semibold text-gray-700 mb-4">选择企业</h2>

        <!-- 租户卡片列表（新增创建卡片） -->
        <div class="grid grid-cols-4 gap-6">
          
          <!-- 原有租户卡片列表 -->
          <div
            v-for="tenant in tenants"
            :key="tenant.tenantId"
            class="relative flex items-center justify-center h-32 rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden"
            :class="selectedTenantId === tenant.tenantId
              ? 'bg-blue-100 border-2 border-blue-500 text-blue-700'
              : 'bg-white border border-gray-200 text-gray-700 hover:shadow-lg hover:scale-105'"
            @click="selectedTenantId = tenant.tenantId"
          >
            <!-- 删除按钮（悬停显示） -->
            <button
              class="absolute fa-solid fa-xmark top-2 right-2 w-6 h-6 rounded-full bg-red-100 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-red-200 hover:text-red-600 z-10"
              @click.stop="handleShowDeleteConfirm(tenant.tenantId, tenant.tenantName)"
              :disabled="loading"
            >
              <i class="fa fa-trash-o text-xs"></i>
            </button>

            <!-- 默认首字母 -->
            <span
              class="text-3xl font-bold transition-opacity duration-300 group-hover:opacity-0"
            >
              {{ tenant.tenantName.charAt(0) }}
            </span>

            <!-- 悬停显示信息 -->
            <div
              class="absolute inset-0 flex flex-col items-center justify-center text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3"
            >
              <p class="text-lg font-semibold text-gray-800">{{ tenant.tenantName }}</p>
              <p class="text-sm text-gray-500 mt-1">企业简介：{{ tenant.description || '暂无描述' }}</p>
            </div>
          </div>

          <!-- 创建租户卡片 -->
          <div
            class="relative flex flex-col items-center justify-center h-32 rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden bg-white border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50"
            @click="showCreateTenantModal = true"
          >
            <!-- 加号图标 -->
            <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center transition-all group-hover:bg-blue-100">
              <i class="fa fa-plus text-xl"></i>
            </div>
            <!-- 文字提示 -->
            <p class="mt-2 text-sm font-medium">创建新企业</p>
          </div>

        </div>

        <!-- 确认按钮（保持原有） -->
        <div class="mt-6 flex justify-end">
          <button
            class="px-6 py-2 rounded-xl font-medium text-white shadow-md transition-all duration-200
                  bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700
                  disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed"
            :disabled="!selectedTenantId || loading"
            @click="handleSelect(tenants)"
          >
            <i v-if="loading" class="fa fa-spinner fa-spin mr-1"></i>
            {{ loading ? '确认中...' : '确认选择' }}
          </button>
        </div>
      </div>

      <!--创建租户弹窗 -->
      <div v-if="showCreateTenantModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-bold text-gray-800">创建新企业</h3>
            <button @click="showCreateTenantModal = false" class="text-gray-400 hover:text-gray-600">
              <i class="fa fa-times"></i>
            </button>
          </div>

          <!-- 租户名称输入框 -->
          <div class="mb-6">
            <label for="tenantName" class="block text-sm font-medium text-gray-700 mb-2">企业名称</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fa fa-building text-gray-400"></i>
              </div>
              <input
                type="text"
                id="tenantName"
                v-model="newTenantName"
                :disabled="loading"
                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:bg-gray-100"
                placeholder="请输入企业名称（2-20字）"
                maxlength="20"
              >
            </div>
            <!-- 输入错误提示 -->
            <p v-if="tenantNameError" class="mt-1 text-xs text-red-500">{{ tenantNameError }}</p>
          </div>

          <!-- 弹窗底部按钮 -->
          <div class="flex justify-end gap-3">
            <button
              class="px-4 py-2 rounded-lg font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 transition-all"
              @click="showCreateTenantModal = false"
              :disabled="loading"
            >
              取消
            </button>
            <button
              class="px-6 py-2 rounded-lg font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed"
              @click="handleCreateTenant(newTenantName)"
              :disabled="loading || !newTenantName.trim()"
            >
              <i v-if="loading" class="fa fa-spinner fa-spin mr-1"></i>
              确认创建
            </button>
          </div>
        </div>
      </div>

      <!--删除租户确认弹窗 -->
      <div v-if="showDeleteConfirm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
          <div class="mb-4">
            <h3 class="text-lg font-bold text-gray-800">确认删除</h3>
            <p class="mt-2 text-gray-600">您确定要删除企业「{{ deleteTenantName }}」吗？删除后将无法恢复，请谨慎操作。</p>
          </div>

          <div class="flex justify-end gap-3">
            <button
              class="px-4 py-2 rounded-lg font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 transition-all"
              @click="showDeleteConfirm = false"
              :disabled="loading"
            >
              取消
            </button>
            <button
              class="px-6 py-2 rounded-lg font-medium text-white bg-red-500 hover:bg-red-600 transition-all disabled:bg-gray-300 disabled:cursor-not-allowed"
              @click="handleDeleteTenant"
              :disabled="loading"
            >
              <i v-if="loading" class="fa fa-spinner fa-spin mr-1"></i>
              确认删除
            </button>
          </div>
        </div>
      </div>


      <!-- 选择系统页面 -->
      <!-- <Systems 
        v-if="showSystemsView && isLogin" 
        :selected-tenant="selectedTenant"
        :systems="tenantSystems"
        :loading="systemLoading"
        @back="showSystemsView = true"
        @enter-system="handleEnterSystem"
      /> -->

      <!-- 底部版本号 -->
      <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 text-gray-400 text-sm">
        版本 {{ version }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../store/user'
import type { LoginParams, RegisterParams, TenantInfo } from '../api/login/type'
import { addDynamicRoutes, getDefaultViewRoute } from '../router/router'
import { useRouterStore } from '@/store/router'
import { getTemToken, removetemToken } from '@/utils/auth'
import Systems from '@/components/Systems.vue'



const version = import.meta.env.VITE_APP_VERSION
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()
const isGetToken = ref(true)

const registerForm = ref<RegisterParams>({
  username: '',
  phoneNumber: '',
  email: '',
  emailCode: '',
  password: '',
  confirmPassword:''
})



// 切换到注册
const switchToRegister = () => {
  isRegister.value = true
  errorMessage.value = ''
  successMessage.value = ''
}

const vercodeCheckStatus = ref<'idle' | 'error'>('idle') // 验证码校验状态
const vercodeCheckMsg = ref('') // 验证码校验提示

// 检查注册表单是否有效
const isRegisterFormValid = computed(() => {
  return registerForm.value.username && 
         registerForm.value.email && 
         registerForm.value.password && 
         registerForm.value.password.length >= 6 &&
         registerForm.value.confirmPassword &&
         registerForm.value.password === registerForm.value.confirmPassword
})


//手机号格式化（自动过滤非数字字符）
const formatPhoneNumber = () => {
  registerForm.value.phoneNumber = registerForm.value.phoneNumber.replace(/[^0-9]/g, '')
}

//处理注册
const handleRegister = async () => {
  // 表单验证
  if (!registerForm.value.username) {
    errorMessage.value = '请输入用户名'
    return
  }
  
  if (!registerForm.value.email) {
    errorMessage.value = '请输入邮箱'
    return
  }
  
  if (!registerForm.value.password || registerForm.value.password.length < 6) {
    errorMessage.value = '密码长度不能少于6位'
    return
  }
  
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    errorMessage.value = '两次输入的密码不一致'
    return
  }

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    // 调用注册接口
    const success = await userStore.register(registerForm.value)
    
    if (success) {
      successMessage.value = '注册成功，请登录'
      // 清空注册表单
      registerForm.value = {
        username: '',
        phoneNumber: '',
        email: '',
        emailCode: '',
        password: '',
        confirmPassword:''
      }
      // 2秒后自动切换到登录
      setTimeout(() => {
        switchToLogin()
      }, 2000)
    }
  } catch (error) {
    errorMessage.value = '注册失败，请稍后重试'
    console.error('注册失败:', error)
  } finally {
    loading.value = false
  }
}



const form = ref<LoginParams>({
  username: userStore.savedUsername || '',
  password: ''
})

const showPassword = ref(false)
const showRegPassword = ref(false)
const loading = ref(false)
const isLogin = ref(false)
const isRegister = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const rememberMe = ref(!!userStore.savedUsername)



// 切换到登录
const switchToLogin = () => {
  isRegister.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

//处理登录
const handleLogin = async () => {
  if (!form.value.username || !form.value.password) {
    errorMessage.value = '请输入用户名和密码'
    return
  }

  loading.value = true
  errorMessage.value = ''

  const res:any = await userStore.login(form.value)

  if (res === true) {
    tenants.value = JSON.parse(localStorage.getItem('tenantInfoList')!)
    isLogin.value = true
    // 处理"记住我"
    userStore.saveUsername(form.value.username, rememberMe.value)
  } else {
    // 登录失败的提示信息已在 store action 中处理
    console.log(res)
    errorMessage.value = res // 可以提供一个通用错误
  }

  loading.value = false
}

//租户选择
const tenants = ref()
const selectedTenantId = ref<string>()
const showCreateTenantModal = ref(false)  // 创建租户弹窗显示状态
const showDeleteConfirm = ref(false)      // 删除确认弹窗显示状态

const newTenantName = ref('')             // 新租户名称输入值
const deleteTenantId = ref('')            // 待删除租户ID
const deleteTenantName = ref('')          // 待删除租户名称
const tenantNameError = ref('')           // 租户名称输入错误提示

//选择租户
const handleSelect = async (tenants: TenantInfo[]) => {

  try{
    const tmepId = tenants.find(t => t.tenantId === selectedTenantId.value)?.tenantId ?? "未找到id"

    const success = await userStore.getToken(tmepId)

    if(success){

      // 获取重定向路径，优先使用URL参数中的redirect，否则使用用户设置的默认视图
      // const redirectPath = route.query.redirect as string

      // const targetPath = redirectPath || getDefaultViewRoute()

      // router.push(targetPath)
      
      removetemToken()
    }
  }catch(error){
    console.log(error,'=======请求失败=======')
  }
}

//创建租户
const handleCreateTenant = async (tenantName: string) =>{

  const success = await userStore.createTenant(tenantName)
  if(success){
    const redirectPath = route.query.redirect as string

    const targetPath = redirectPath || getDefaultViewRoute()

    router.push(targetPath)
    
    removetemToken()

    console.log('创建租户成功')
  }else{
    console.log('创建租户失败')
  }
}

//删除租户
const handleShowDeleteConfirm = (tenantId: string, tenantName: string) => {
  deleteTenantId.value = tenantId
  deleteTenantName.value = tenantName
  showDeleteConfirm.value = true
}

const handleDeleteTenant = async () => {
  const success = await userStore.deleteTenant(deleteTenantId.value)

  if(success){
    tenants.value =  tenants.value.filter((item: any) => item.tenantId !== deleteTenantId.value)

    localStorage.setItem('tenantInfoList', JSON.stringify(tenants.value))

    showDeleteConfirm.value = false
  }
}

//=====系统选择======
const showSystemsView = ref(true  )
const selectedTenant = ref()
const systemLoading = ref()
const handleEnterSystem = () =>{}
const tenantSystems = ref()



onMounted(() => {
  // 如果已登录，直接跳转到用户设置的默认视图或redirect指定的页面
  const RouterStore = useRouterStore()
  addDynamicRoutes(RouterStore.route)

  if(getTemToken()){
    tenants.value = JSON.parse(localStorage.getItem('tenantInfoList')!)
    isLogin.value = true
  }

  if (userStore.isLoggedIn) {
    const redirectPath = route.query.redirect as string
    const targetPath = redirectPath || getDefaultViewRoute()
    router.push(targetPath)
  }
})

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}



//正则表达式
const phoneReg = ref(/^1[3-9]\d{9}$/) // 手机号正则
const emailReg = ref(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/) // 邮箱正则

//发送邮箱验证码
const isSendingCode = ref(false) // 是否正在发送验证码
const countdown = ref(60) // 验证码倒计时
const countdownTimer = ref<NodeJS.Timeout | null>(null) // 倒计时定时器


//发送邮箱验证码
const sendEmailCode = async () => {
  try {
    isSendingCode.value = true
    // 调用后端发送验证码接口
    const res = await userStore.sendEmailCode(registerForm.value.email)
    if (res) {
      errorMessage.value = ''
      // 启动倒计时
      countdown.value = 60
      countdownTimer.value = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          isSendingCode.value = false
          if (countdownTimer.value) clearInterval(countdownTimer.value)
        }
      }, 1000)
    } else {
      errorMessage.value = res || '验证码发送失败，请重试'
      isSendingCode.value = false
    }
  } catch (err) {
    errorMessage.value = '网络错误，验证码发送失败'
    isSendingCode.value = false
    console.error('发送验证码失败:', err)
  }
}


</script>

<style scoped>
/* 登录表单样式 */
.bg-primary {
  background-color: #3b82f6;
}

.text-primary {
  color: #3b82f6;
}

.focus\:ring-primary:focus {
  --tw-ring-color: #3b82f6;
}

.focus\:border-primary:focus {
  border-color: #3b82f6;
}
</style>
import { defineStore } from 'pinia'
import type { RouteRecordRaw } from 'vue-router'
import { UserInfo } from '../api/user/type'
import { getToken, setToken, removeToken, getTemToken, settemToken } from '../utils/auth'
import { getUserInfo as getUserInfoApi } from '../api/user/user'
import { getRouters } from '../api/router/router'
import { LoginParams, RegisterParams, TenantInfo } from '../api/login/type'
import type { RouteConfig } from '../mock/router'
import { createTenant as createTenantApi, login as loginApi, deleteTenant as deleteTenantApi, register, sendEmailCode } from '../api/login/login'
import { logout as logoutApi} from '@/api/login/login'
import { getToken as getTokenApi} from '@/api/login/login'
// Constants for localStorage keys
const USER_INFO_KEY = 'userInfo'
const SAVED_USERNAME_KEY = 'savedUsername'

// Helper function to get initial user info from localStorage
const getInitialUserInfo = (): UserInfo | null => {
  const userInfoStr = localStorage.getItem(USER_INFO_KEY)
  if (userInfoStr) {
    try {
      return JSON.parse(userInfoStr)
    } catch (e) {
      console.error(`Failed to parse user info from localStorage with key: ${USER_INFO_KEY}`, e)
      localStorage.removeItem(USER_INFO_KEY)
      return null
    }
  }
  return null
}

// Helper function to get initial saved username from localStorage
const getInitialSavedUsername = (): string => {
  return localStorage.getItem(SAVED_USERNAME_KEY) || ''
}

// 组件路径映射
const componentMap: Record<string, () => Promise<any>> = {
  Dashboard: () => import('../view/inside/Dashboard.vue'),
  Jiankong: () => import('../view/inside/Jiankong.vue'),
  Baojing: () => import('../view/inside/Baojing.vue'),
  Analyse: () => import('../view/inside/Analyse.vue'),
  Device: () => import('../view/inside/Device.vue'),
  Setting: () => import('../view/inside/Setting.vue'),
  Userm: () => import('../view/inside/Userm.vue'),
  Profile: () => import('../view/inside/Profile.vue')
}

// 将后端路由配置转换为Vue Router路由配置
const transformRoutes = (routes: RouteConfig[]): RouteRecordRaw[] => {
  return routes.map(route => ({
    path: route.path,
    name: route.name,
    component: componentMap[route.component],
    meta: route.meta,
    children: route.children ? transformRoutes(route.children) : undefined
  }))
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    temToken: getTemToken(),
    userInfo: getInitialUserInfo(),
    savedUsername: getInitialSavedUsername(),
    //租户数据
    tenants:[] as TenantInfo[], 
    // 动态路由相关状态
    routes: [] as RouteConfig[],
    permissions: [] as string[],
    routesLoaded: false,
    //卡片数据
    cardData:{
      cameraCount:NaN,
      alarmCount:NaN,
      deviceCount:NaN
    }
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    userRole: (state) => state.userInfo?.role,
    userAvatar: (state) => state.userInfo?.avatar,
    userId: (state) => state.userInfo?.id,
    username: (state) => state.userInfo?.username,
    // 获取用户可访问的路由
    accessibleRoutes: (state) => state.routes,
    // 获取用户权限
    userPermissions: (state) => state.permissions,
    // 检查是否有特定权限
    hasPermission: (state) => (permission: string) => {
      return state.permissions.includes(permission)
    },
    // 检查是否有特定角色
    hasRole: (state) => (role: string) => {
      return state.userInfo?.role === role
    }
  },
  actions: {
    //登入主系统获取租户信息和temtoken
    async login(loginForm: LoginParams) {
      try {
        const res:any = await loginApi(loginForm)

        if (res) {
          this.temToken = res.tempToken
          this.tenants = res.tenantInfoList

          //保存租户信息和用户信息
          localStorage.setItem(USER_INFO_KEY, JSON.stringify({username : res.username, id : res.userId}))
          localStorage.setItem('tenantInfoList', JSON.stringify(res.tenantInfoList))

          this.userInfo = getInitialUserInfo()
          
          settemToken(res.tempToken)

          // await this.fetchUserInfo()

          // 登录成功后获取动态路由
          // await this.generateRoutes()
        }
        return true
      } catch (error:any) {
        console.error('Login failed:', error)
        return error.message
      }
    },

    //通过租户获取token
    async getToken(tenantId:string){
      try {
        const params  = {
          tempToken: this.temToken!,
          userId: this.userId!,
          username: this.username!,
          tenantId: tenantId
        }
        
        const res = await getTokenApi(params)
        this.token = res.token
        setToken(res.token)

        await this.fetchUserInfo()

        return true

      } catch (error) {
        console.error('Login failed:', error)
        return false
      }
    },

    //短信验证
    async sendEmailCode(email:string){
      try{

        console.log('开始发送邮件')

        const res = await sendEmailCode({email})

        if(res){
          console.log('邮件发送成功')
        }

      } catch (error) {
        console.error('Login failed:', error)
        return false
      }
    },

    //处理主系统注册
    async register(form:RegisterParams){
      try {
        const res = await register(form)

        return true

      } catch (error) {
        console.error('Login failed:', error)
        return false
      }
    },

    //获取用户信息
    async fetchUserInfo() {
      try {
        const userInfo = await getUserInfoApi()
        console.log(userInfo,'===============userInfo')

        if(userInfo.code === 200){

        }else{
          this.userInfo = userInfo
        }
        
        localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo))
      } catch (error) {
        console.error('Fetch user info failed:', error)
      }
    },

    //创建租户
    async createTenant(tenantName:string) {
      try {
        
        const userInfo =  JSON.parse(localStorage.getItem('userInfo')!)
        const params = {
          name: tenantName,
          tempToken: getTemToken()!,
          userId: userInfo.id,
          username: userInfo.username,
        }

        const res = await createTenantApi(params)
        if(res){

          this.token = res.token

          setToken(res.token)


          return true
        }
      } catch (error) {
        console.error('createTenant failed:', error)
          return false
      }
    },

    //删除租户
    async deleteTenant(tenantId: string){
      try{
        const userInfo =  JSON.parse(localStorage.getItem('userInfo')!)

        const params = {
          tenantId: tenantId,
          tempToken: getTemToken()!,
          userId: userInfo.id,
          username: userInfo.username,
        }

        const res = await deleteTenantApi(params)

        if(res){
          console.log('租户删除成功')
          return true
        }

      } catch (error) {
        console.error('deleteTenant failed:', error)
          return false
      }
    },

    // 生成动态路由
    async generateRoutes() {
      try {
        if (!this.userInfo?.role) {
          throw new Error('用户角色信息缺失')
        }

        console.log('🔍 请求动态路由，用户角色:', this.userInfo.role)
        const response = await getRouters(this.userInfo.role)
        console.log('📦 API响应完整对象:', response)
        console.log('📦 API响应类型:', typeof response)
        console.log('📦 API响应data属性:', response.data)
        console.log('📦 API响应routes属性:', (response as any).routes)
        
        // 尝试从不同位置获取数据
        let routeData = response.data || response
        console.log('📦 最终数据对象:', routeData)
        
        if (!routeData || typeof routeData !== 'object') {
          throw new Error('API响应格式错误: ' + JSON.stringify(routeData))
        }
        
        const { routes, permissions } = routeData
        
        this.routes = routes
        this.permissions = permissions
        this.routesLoaded = true
        
        console.log('动态路由生成成功:', routes)
        return transformRoutes(routes)
      } catch (error) {
        console.error('Generate routes failed:', error)
        // 如果获取动态路由失败，使用默认路由
        this.routes = []
        this.permissions = []
        this.routesLoaded = false
        throw error
      }
    },
    
    // 重置路由状态
    resetRoutes() {
      this.routes = []
      this.permissions = []
      this.routesLoaded = false
    },

    async logout() {
      await logoutApi(this.savedUsername)
      removeToken()
      localStorage.removeItem(USER_INFO_KEY)
      localStorage.removeItem('userInfo')
      localStorage.removeItem('tenantInfoList')
      this.token = null
      this.userInfo = null
      
      window.location.href = '/login'
      // 清除路由状态
      this.resetRoutes()
    },
    
    saveUsername(username: string, remember: boolean) {
      if (remember) {
        this.savedUsername = username
        localStorage.setItem(SAVED_USERNAME_KEY, username)
      } else {
        this.savedUsername = ''
        localStorage.removeItem(SAVED_USERNAME_KEY)
      }
    },

    updateLocalUserInfo(newUserInfo: Partial<UserInfo>) {
      if (this.userInfo) {
          const updatedUserInfo = { ...this.userInfo, ...newUserInfo };
          this.userInfo = updatedUserInfo;
          localStorage.setItem(USER_INFO_KEY, JSON.stringify(updatedUserInfo));
      }
    }
  }
})
import axios from 'axios'
import { removeToken } from '../utils/auth'
import cookie from 'js-cookie'

// 获取环境变量
const isDev = import.meta.env.DEV
const baseURL = import.meta.env.VITE_API_BASE_URL || ''

console.log(' Request 配置信息:')
console.log('  - 环境:', isDev ? '开发环境' : '生产环境')
console.log('  - API基础URL:', baseURL)
console.log('  - 是否使用Mock:', baseURL === '')

// 创建axios实例
const service = axios.create({
  // 开发环境：baseURL 为空，使用 Vite 代理 (/api -> http://119.45.133.151)
  // 生产环境：可设置 VITE_API_BASE_URL 为完整 API 地址
  baseURL: baseURL,
  timeout: 30000,
  // 跨域请求配置
  withCredentials: false, // 根据后端CORS设置决定
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // const method = config.method?.toUpperCase() || 'GET'
    // const url = config.url || ''
    
    // console.log(` 发送请求: ${method} ${url}`)
    // console.log('  - 完整URL:', config.baseURL + url)
    // console.log('  - 请求头:', config.headers)
    
    // 添加认证token
    const token = cookie.get('token')
      // console.log(!!token,'==========token============')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    
    // 如果是开发环境且使用代理，添加原始host头
    if (isDev && baseURL && baseURL.startsWith('http')) {
      config.headers['X-Original-Host'] = new URL(baseURL).host
    }
    
    return config
  },
  error => {
    console.error(' 请求拦截器错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    // console.log(' 收到响应:', response.status, response.config.url)
    // console.log(' 响应数据类型:', typeof response.data)
    // console.log(' 响应数据:', response.data)
    // console.log(' 响应头:', response.headers)
    
    const res = response.data
    
    // 处理不同的响应格式
    if (res && typeof res === 'object') {
      // 标准API响应格式
      if (res.code !== undefined) {
        if (res.code === 200 || res.code === 0) {
          return res.data || res
        } else {
          console.error(' 业务错误:', res.message || '未知错误')
          return Promise.reject(new Error(res.msg || '请求失败'))
        }
      }
      // 直接返回数据
      return res
    }
    
    // 处理其他成功状态
    if (response.status >= 200 && response.status < 300) {
      return response.data
    }
    
    return Promise.reject(new Error('请求失败'))
  },
  error => {
    console.error(' 响应错误:', error)
    
    // 处理网络错误
    if (!error.response) {
      console.error('网络错误或服务器无响应')
      return Promise.reject(new Error('网络连接失败，请检查网络或服务器状态'))
    }
    
    // 处理HTTP状态码错误
    const { status, data } = error.response
    let message = '请求失败'
    
    switch (status) {
      case 401:
        message = 'Token无效或已过期，请重新登录'
        removeToken()
        // 避免在登录页面重复跳转
        if (window.location.pathname !== '/login') {
          setTimeout(() => {
            window.location.href = '/login'
          }, 1000)
        }
        break
      case 403:
        message = '权限不足，拒绝访问'
        break
      case 404:
        message = '请求的资源不存在'
        break
      case 500:
        message = '服务器内部错误'
        break
      case 502:
        message = '网关错误'
        break
      case 503:
        message = '服务暂时不可用'
        break
      default:
        message = data?.message || `请求失败 (${status})`
    }
    
    console.error(`HTTP ${status}:`, message)
    return Promise.reject(new Error(message))
  }
)


// const request = {
//   get: (url: string, params?: any) => service.get(url, { params }),

//   post: (url: string, data: any) => service.post(url, data),

//   put: (url: string, data: any) => service.put( url, data),

//   delete: (url: string, params?: any) => service.delete(url ,{params}),
// }

export default service


import { jwtDecode } from 'jwt-decode'
import Cookies from 'js-cookie';

// JWT Token 管理工具 (仅处理Token)

// --- Cookie 辅助函数 ---
function setCookie(name: string, value: string, days: number = 7) {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    expires = "; expires=" + date.toUTCString();
  }
  document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

function getCookie(name: string): string | null {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for(let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1,c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length,c.length);
  }
  return null;
}

function removeCookie(name: string) {
  setCookie(name, '', -1);
}


/**
 * 获取存储的token
 */
export function getToken(): string | null {
  return getCookie('token')
}

/**
 * 获取存储的getTemToken
 */
export function getTemToken(): string | null {
  return getCookie('temtoken')
}

/**
 * 设置token
 */
export function setToken(token: string): void {
  setCookie('token', token, 7) // 7天过期
}

/**
 * 设置getTemToken
 */
export function settemToken(temtoken: string): void {
  setCookie('temtoken', temtoken, 1) // 1天过期
}


/**
 * 移除token
 */
export function removeToken(): void {
  removeCookie('token')
  removeCookie('refreshToken')
}

/**
 * 移除temtoken
 */
export function removetemToken(): void {
  removeCookie('temtoken')
}



/**
 * 获取refresh token
 */
export function getRefreshToken(): string | null {
  return getCookie('refreshToken')
}

/**
 * 设置refresh token
 */
export function setRefreshToken(token: string): void {
  setCookie('refreshToken', token, 30) // 30天过期
}

/**
 * 检查token是否存在
 */
export function hasToken(): boolean {
  return !!getToken()
}

/**
 * 解析JWT token（使用 jwt-decode 库）
 */
export function parseJWT<T = any>(token: string): T | null {
  try {
    return jwtDecode<T>(token)
  } catch (error) {
    console.error('Token解析失败:', error)
    return null
  }
}

/**
 * 检查token是否过期
 */
export function isTokenExpired(token: string): boolean {
  const payload = parseJWT(token)
  if (!payload || !payload.exp) {
    return true
  }
  
  const currentTime = Date.now()
  return payload.exp < currentTime
}

/**
 * 清除所有认证信息并跳转到登录页
 */
// export function logout() {
//   removeToken()
//   // 如果在Vue Router环境中，可以添加路由跳转
//   window.location.href = '/login'
// } 

//获取token中的数据
export function getTokenData() {
  const token = Cookies.get('token'); // 从 cookie 中获取 token
  if (token) {
    try {
      const decoded = jwtDecode(token); // 解码 token
      return decoded; // 返回解析后的数据
    } catch (error) {
      console.error('Token 解析错误:', error);
      return null; // 解析失败时返回 null
    }
  }
  return null; // 如果没有 token，返回 null
}

//时间转换
export function convertToLocalTime(isoString: string) {
  const date = new Date(isoString)
  const year = date.getFullYear()
  const month = ('0' + (date.getMonth() + 1)).slice(-2)
  const day = ('0' + date.getDate()).slice(-2)
  const hours = ('0' + date.getHours()).slice(-2)
  const minutes = ('0' + date.getMinutes()).slice(-2)
  const seconds = ('0' + date.getSeconds()).slice(-2)

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

//
export function formatLocalDateTime(date: Date): string {
const pad = (n: number) => n.toString().padStart(2, '0')
const year = date.getFullYear()
const month = pad(date.getMonth() + 1)
const day = pad(date.getDate())
const hour = pad(date.getHours())
const minute = pad(date.getMinutes())
const second = pad(date.getSeconds())
return `${year}-${month}-${day}T${hour}:${minute}:${second}`
}
//
export function convertToISOFormat(input: string): string {
    // 分割日期和时间部分
    const [datePart, timePart] = input.split(' ');
    // 分割日期部分为年、月、日
    const [year, month, day] = datePart.split('/');
    // 重组为ISO格式
    if(timePart){
      return `${year}-${month}-${day}T${timePart}`;
    }else{
      return `${year}-${month}-${day}T00:00:00`;
    }
}
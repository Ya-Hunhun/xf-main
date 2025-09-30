import request from '../../utils/request'
import type { delTenantParams, LoginParams, LoginSuccessData, RegisterParams, TenantParams, TokenParams, TokenResponse } from './type'

// 用户登录接口
export function login(data: LoginParams): Promise<LoginSuccessData> {
  return request({
    url: '/gateway/authentication/authenticate',
    method: 'post',
    data
  })
}

//根据租户信息，生成token
export function getToken(data: TokenParams): Promise<TokenResponse> {
  return request({
    url: '/gateway/tenant/get-token',
    method: 'post',
    data
  })
}

//创建租户
export function createTenant(data: TenantParams): Promise<any> {
  return request({
    url: '/gateway/tenant/create',
    method: 'post',
    data
  })
}

//删除租户
export function deleteTenant(data: delTenantParams): Promise<any> {
  return request({
    url: '/gateway/tenant/delete',
    method: 'delete',
    data
  })
}

// 退出登录接口
export function logout(username:string): Promise<any> {
  return request({
    url: '/gateway/authentication/logout',
    method: 'get',
    params: {
      username, // 这里会将 username 添加为查询参数
    },
  })
}

//获取邮箱验证码
export function sendEmailCode(params: {email:string}): Promise<any> {
  return request({
    url: '/gateway/authentication/get-email-code',
    method: 'post',
    params
  })
}


// 用户注册接口
export function register(data: RegisterParams): Promise<any> {
  return request({
    url: '/gateway/authentication/register',
    method: 'post',
    data
  })
}

// 刷新token接口
export function refreshToken(refreshToken: string): Promise<LoginSuccessData> {
  return request({
    url: '/gateway/authentication/authenticate',
    method: 'post',
    data: { refreshToken }
  })
}

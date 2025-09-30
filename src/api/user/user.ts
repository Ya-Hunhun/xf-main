import request from "../../utils/request";
import { 
  UserInfo, 
  UpdateUserInfoParams, 
  UpdateUserPasswordParams,
  CreateUserParams,
  UpdateUserParams,
  UserStatsResponse,
  UserActivitiesResponse,
  UserListItem,
  UserChange
} from "./type";

// 申请加入系统
export function applyForGroup(): Promise<UserInfo> {
    return request({
      url: '/sip-route/user/getUserInfo',
      method: 'get'
    })
  }

//获取用户信息
export function getUserInfo(): Promise<UserInfo> {
  return request({
    url: '/sip-route/user/getUserInfo',
    method: 'get'
  })
}


//更新用户信息（邮箱手机名称）
export function updateUserInfo(data: UpdateUserInfoParams): Promise<UserInfo> {
    return request({
      url: '/sip-route/user/update',
      method: 'post',
      data
    })
}

//暂未实现该接口
export function updateUserPassword(data: UpdateUserPasswordParams): Promise<UserInfo> {
    return request({
      url: '/api/user/updatePassword',
      method: 'post',
      data
    })
  }

//暂未实现该接口
export function uploadAvatar(file: File): Promise<{ url: string }> {
    const formData = new FormData()
    formData.append('avatar', file)
    
    return request({
      url: '/api/user/uploadAvatar',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }

// 获取用户列表
export function getUserList(): Promise<UserListItem[]> {
  return request({
    url: '/sip-route/user/getUsers',
    method: 'get',
  })
}









// 获取用户统计信息
export function getUserStats(): Promise<UserStatsResponse> {
  return request({
    url: '/api/user/stats',
    method: 'get'
  })
}

// 创建用户
export function createUser(data: CreateUserParams): Promise<UserListItem> {
  return request({
    url: '/api/user/create',
    method: 'post',
    data
  })
}

// 更新用户信息
export function updateUser(data: UpdateUserParams): Promise<UserListItem> {
  return request({
    url: '/api/user/manage/update',
    method: 'post',
    data
  })
}

// 删除用户
export function deleteUser(id: number): Promise<{ success: boolean }> {
  return request({
    url: `/api/user/delete/${id}`,
    method: 'delete'
  })
}

// 审核通过用户
export function approveUser(id: number): Promise<UserListItem> {
  return request({
    url: `/api/user/approve/${id}`,
    method: 'post'
  })
}

// 解锁用户
export function unlockUser(id: number): Promise<UserListItem> {
  return request({
    url: `/api/user/unlock/${id}`,
    method: 'post'
  })
}

// 获取最近活动
export function getUserActivities(limit: number = 10): Promise<UserActivitiesResponse> {
  return request({
    url: '/api/user/activities',
    method: 'get',
    params: { limit }
  })
}

export function getUserChange(): Promise<UserChange> {
  return request({
    url: '/api/user/change',
    method: 'get'
  })
}
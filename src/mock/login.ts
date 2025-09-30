import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 模拟用户数据
const mockUsers = [
  { username: 'superadmin', password: '123456', role: 'superadmin', name: '超级管理员' },
  { username: 'admin', password: '123456', role: 'admin', name: '管理员' },
  { username: 'user', password: '123456', role: 'admin', name: '普通用户' },
  { username: 'test', password: '123456', role: 'admin', name: '测试用户' },
]

const loginMock: MockMethod = {
  url: '/api/login',
  method: 'post',
  response: ({ body }: { body: Record<string, any> }) => {
    const { username, password } = body
    const user = mockUsers.find(
      (u) => u.username === username && u.password === password
    )

    if (user) {
      const token = `mock-token-${user.role}-${Mock.Random.guid()}`
      return {
        code: 200,
        message: '登录成功',
        data: {
          token,
          refreshToken: Mock.Random.guid(),
          userInfo: {
            id: Mock.Random.id(),
            username: user.username,
            email: `${user.username}@example.com`,
            avatar: Mock.Random.image('100x100'),
            role: user.role,
            name: user.name,
            status: 'active'
          },
        },
      }
    } else {
      return {
        code: 400,
        message: '用户名或密码错误',
        data: null,
      }
    }
  },
}

const logoutMock: MockMethod = {
  url: '/api/logout',
  method: 'post',
  response: {
    code: 200,
    message: '退出成功',
    data: null,
  },
}

const refreshTokenMock: MockMethod = {
  url: '/api/refresh-token',
  method: 'post',
  response: ({ body }: { body: Record<string, any> }) => {
    const { refreshToken } = body

    if (refreshToken) {
      const newToken = `mock-token-refreshed-${Mock.Random.guid()}`
      return {
        code: 200,
        message: 'Token刷新成功',
        data: {
          token: newToken,
          refreshToken: Mock.Random.guid(),
          userInfo: {
            id: Mock.Random.id(),
            username: 'admin',
            email: 'admin@example.com',
            avatar: Mock.Random.image('100x100'),
            role: 'admin',
          },
        },
      }
    } else {
      return {
        code: 400,
        message: 'Refresh token无效',
        data: null,
      }
    }
  },
}

export default [loginMock, logoutMock, refreshTokenMock] as MockMethod[] 
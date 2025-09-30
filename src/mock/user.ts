import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 生成用户列表数据
const generateUsers = () => {
  const users = [
    {
      id: 1,
      name: '超级管理员',
      email: 'superadmin@example.com',
      role: 'superadmin',
      status: 'active',
      lastLogin: new Date().toISOString(),
      avatar: 'https://picsum.photos/id/1005/40/40',
      createTime: Mock.Random.datetime()
    },
    {
      id: 2,
      name: '张三',
      email: 'zhangsan@example.com',
      role: 'admin',
      status: 'active',
      lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      avatar: 'https://picsum.photos/id/1012/40/40',
      createTime: Mock.Random.datetime()
    },
    {
      id: 3,
      name: '李四',
      email: 'lisi@example.com',
      role: 'admin',
      status: 'active',
      lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      avatar: 'https://picsum.photos/id/1027/40/40',
      createTime: Mock.Random.datetime()
    },
    {
      id: 4,
      name: '王五',
      email: 'wangwu@example.com',
      role: 'admin',
      status: 'pending',
      lastLogin: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      avatar: 'https://picsum.photos/id/1025/40/40',
      createTime: Mock.Random.datetime()
    },
    {
      id: 5,
      name: '赵六',
      email: 'zhaoliu@example.com',
      role: 'admin',
      status: 'locked',
      lastLogin: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      avatar: 'https://picsum.photos/id/1074/40/40',
      createTime: Mock.Random.datetime()
    }
  ]

  // 生成更多随机用户
  for (let i = 6; i <= 24; i++) {
    users.push({
      id: i,
      name: Mock.Random.cname(),
      email: Mock.Random.email(),
      role: Mock.Random.pick(['admin']), // 只生成admin角色
      status: Mock.Random.pick(['active', 'locked', 'pending']),
      lastLogin: Mock.Random.datetime(),
      avatar: `https://picsum.photos/id/${1000 + i}/40/40`,
      createTime: Mock.Random.datetime()
    })
  }

  return users
}

// 生成活动数据
const generateActivities = () => [
  {
    id: 1,
    type: 'user_add',
    description: '管理员 添加了新用户 <span class="text-primary">赵六</span>',
    time: new Date(Date.now() - 10 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    type: 'user_lock',
    description: '系统 锁定了用户 <span class="text-warning">王五</span> (多次登录失败)',
    time: new Date(Date.now() - 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    type: 'user_login',
    description: '张三 登录系统',
    time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 4,
    type: 'user_edit',
    description: '管理员 修改了用户 <span class="text-secondary">李四</span> 的权限',
    time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 5,
    type: 'user_delete',
    description: '管理员 删除了用户 <span class="text-danger">孙七</span>',
    time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
]

let mockUsers = generateUsers()
let mockActivities = generateActivities()

const userMock: MockMethod = {
    url: '/api/user/info',
    method: 'get',
    response: ({ headers }: { headers: any }) => {
        // 从token中获取用户信息（简单模拟）
        const token = headers.authorization?.replace('Bearer ', '')
        
        // 根据token判断用户角色（这里简化处理）
        let userInfo = {
            id: Mock.Random.id(),
            username: 'admin',
            email: 'admin@example.com',
            avatar: Mock.Random.image('150x150', '#50B347', '#FFF', 'Mock'),
            role: 'admin',
            name: '管理员',
            status: 'active',
            createTime: Mock.Random.datetime(),
        }
        
        // 如果token包含superadmin，返回超管信息
        if (token && token.includes('superadmin')) {
            userInfo = {
                ...userInfo,
                username: 'superadmin',
                email: 'superadmin@example.com',
                role: 'superadmin',
                name: '超级管理员'
            }
        }
        
        return {
            code: 200,
            message: '获取成功',
            data: userInfo
        }
    }
}

const updateUserInfoMock: MockMethod = {
    url: '/api/user/update',
    method: 'post',
    response: ({ body }: { body: any }) => {
        return {
            code: 200,
            message: '更新成功',
            data: body
        }
    }
}

// 获取用户列表
const getUserListMock: MockMethod = {
    url: '/api/user/list',
    method: 'get',
    response: ({ query }: { query: any }) => {
        const { page = 1, pageSize = 10, searchTerm = '', role = '', status = '' } = query
        
        let filteredUsers = mockUsers.filter(user => {
            let match = true
            if (searchTerm) {
                match = match && (user.name.includes(searchTerm) || user.email.includes(searchTerm))
            }
            if (role) {
                match = match && user.role === role
            }
            if (status) {
                match = match && user.status === status
            }
            return match
        })

        const start = (page - 1) * pageSize
        const end = start + parseInt(pageSize)
        const list = filteredUsers.slice(start, end)

        return {
            code: 200,
            message: '获取成功',
            data: {
                list,
                total: filteredUsers.length,
                page: parseInt(page),
                pageSize: parseInt(pageSize)
            }
        }
    }
}

// 获取用户统计
const getUserStatsMock: MockMethod = {
    url: '/api/user/stats',
    method: 'get',
    response: () => {
        const total = mockUsers.length
        const active = mockUsers.filter(u => u.status === 'active').length
        const pending = mockUsers.filter(u => u.status === 'pending').length
        const online = Math.floor(active * 0.4) // 模拟在线用户

        return {
            code: 200,
            message: '获取成功',
            data: {
                total,
                active,
                online,
                pending
            }
        }
    }
}

// 创建用户
const createUserMock: MockMethod = {
    url: '/api/user/create',
    method: 'post',
    response: ({ body }: { body: any }) => {
        console.log('创建用户请求:', body)
        
        const newUser = {
            id: Math.max(...mockUsers.map(u => u.id)) + 1,
            name: body.name,
            email: body.email,
            role: body.role,
            status: body.enabled ? 'active' : 'locked',
            lastLogin: new Date().toISOString(),
            avatar: `https://picsum.photos/id/${Math.floor(Math.random() * 1000)}/40/40`,
            createTime: new Date().toISOString()
        }
        
        mockUsers.push(newUser)
        
        // 添加活动记录
        mockActivities.unshift({
            id: mockActivities.length + 1,
            type: 'user_add',
            description: `管理员 添加了新用户 <span class="text-primary">${body.name}</span>`,
            time: new Date().toISOString()
        })

        console.log('创建用户响应:', newUser)
        return {
            code: 200,
            message: '创建成功',
            data: newUser
        }
    }
}

// 更新用户
const updateUserMock: MockMethod = {
    url: '/api/user/manage/update',
    method: 'post',
    response: ({ body }: { body: any }) => {
        console.log('更新用户请求:', body)
        
        const index = mockUsers.findIndex(u => u.id === body.id)
        if (index !== -1) {
            const oldUser = mockUsers[index]
            mockUsers[index] = {
                ...oldUser,
                name: body.name,
                email: body.email,
                role: oldUser.role === 'superadmin' ? 'superadmin' : body.role, // 保护超级管理员角色
                status: body.enabled ? 'active' : 'locked'
            }
            
            // 添加活动记录
            mockActivities.unshift({
                id: mockActivities.length + 1,
                type: 'user_edit',
                description: `管理员 修改了用户 <span class="text-secondary">${body.name}</span> 的信息`,
                time: new Date().toISOString()
            })

            console.log('更新用户响应:', mockUsers[index])
            return {
                code: 200,
                message: '更新成功',
                data: mockUsers[index]
            }
        }
        
        console.log('用户不存在:', body.id)
        return {
            code: 404,
            message: '用户不存在'
        }
    }
}

// 删除用户 - 修复URL路径参数
const deleteUserMock: MockMethod = {
    url: '/api/user/delete/:id',
    method: 'delete',
    response: ({ url }: { url: string }) => {
        console.log('删除用户请求URL:', url)
        const id = parseInt(url.split('/').pop() || '0')
        const userIndex = mockUsers.findIndex(u => u.id === id)
        
        if (userIndex !== -1) {
            const user = mockUsers[userIndex]
            
            // 防止删除超级管理员
            if (user.role === 'superadmin') {
                return {
                    code: 403,
                    message: '超级管理员账户无法删除'
                }
            }
            
            mockUsers.splice(userIndex, 1)
            
            // 添加活动记录
            mockActivities.unshift({
                id: mockActivities.length + 1,
                type: 'user_delete',
                description: `管理员 删除了用户 <span class="text-danger">${user.name}</span>`,
                time: new Date().toISOString()
            })

            console.log('删除用户成功:', user.name)
            return {
                code: 200,
                message: '删除成功',
                data: { success: true }
            }
        }
        
        console.log('用户不存在:', id)
        return {
            code: 404,
            message: '用户不存在'
        }
    }
}

// 审核用户 - 修复URL路径参数
const approveUserMock: MockMethod = {
    url: '/api/user/approve/:id',
    method: 'post', 
    response: ({ url }: { url: string }) => {
        console.log('审核用户请求URL:', url)
        const id = parseInt(url.split('/').pop() || '0')
        const userIndex = mockUsers.findIndex(u => u.id === id)
        
        if (userIndex !== -1) {
            mockUsers[userIndex].status = 'active'
            
            // 添加活动记录
            mockActivities.unshift({
                id: mockActivities.length + 1,
                type: 'user_edit',
                description: `管理员 审核通过了用户 <span class="text-success">${mockUsers[userIndex].name}</span>`,
                time: new Date().toISOString()
            })

            console.log('审核用户成功:', mockUsers[userIndex].name)
            return {
                code: 200,
                message: '审核通过',
                data: mockUsers[userIndex]
            }
        }
        
        console.log('用户不存在:', id)
        return {
            code: 404,
            message: '用户不存在'
        }
    }
}

// 解锁用户 - 修复URL路径参数
const unlockUserMock: MockMethod = {
    url: '/api/user/unlock/:id',
    method: 'post',
    response: ({ url }: { url: string }) => {
        console.log('解锁用户请求URL:', url)
        const id = parseInt(url.split('/').pop() || '0')
        const userIndex = mockUsers.findIndex(u => u.id === id)
        
        if (userIndex !== -1) {
            mockUsers[userIndex].status = 'active'
            
            // 添加活动记录
            mockActivities.unshift({
                id: mockActivities.length + 1,
                type: 'user_edit',
                description: `管理员 解锁了用户 <span class="text-success">${mockUsers[userIndex].name}</span>`,
                time: new Date().toISOString()
            })

            console.log('解锁用户成功:', mockUsers[userIndex].name)
            return {
                code: 200,
                message: '解锁成功',
                data: mockUsers[userIndex]
            }
        }
        
        console.log('用户不存在:', id)
        return {
            code: 404,
            message: '用户不存在'
        }
    }
}

// 获取用户活动
const getUserActivitiesMock: MockMethod = {
    url: '/api/user/activities',
    method: 'get',
    response: ({ query }: { query: any }) => {
        const { limit = 10 } = query
        const activities = mockActivities.slice(0, parseInt(limit))

        return {
            code: 200,
            message: '获取成功',
            data: {
                list: activities,
                total: mockActivities.length
            }
        }
    }
}

const getUserChangeMock: MockMethod = {
    url: '/api/user/change',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                total: 100,
                active: -80,
                online: 0,
                pending: 20
            }
        }
    }
}




export default [
    userMock, 
    updateUserInfoMock,
    getUserListMock,
    getUserStatsMock,
    createUserMock,
    updateUserMock,
    deleteUserMock,
    approveUserMock,
    unlockUserMock,
    getUserActivitiesMock,
    getUserChangeMock
] as MockMethod[]
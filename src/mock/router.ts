import type { MockMethod } from 'vite-plugin-mock'

// 路由配置类型定义
export interface RouteConfig {
  id: string
  path: string
  name: string
  component: string
  meta: {
    title: string
    icon: string
    requiresAuth: boolean
    roles?: string[]
    hidden?: boolean
    sort?: number
  }
  children?: RouteConfig[]
}

// 基础路由配置（所有角色都可访问）
const baseRoutes: RouteConfig[] = [
  {
    id: 'dashboard',
    path: '/dashboard',
    name: 'dashboard',
    component: 'Dashboard',
    meta: {
      title: '控制面板',
      icon: 'fa-solid fa-gauge',
      requiresAuth: true,
      sort: 1
    }
  },
  {
    id: 'profile',
    path: '/profile',
    name: 'profile',
    component: 'Profile',
    meta: {
      title: '个人中心',
      icon: 'fa fa-user-circle',
      requiresAuth: true,
      sort: 99
    }
  }
]

// 角色路由配置
const roleRoutes: Record<string, RouteConfig[]> = {
  // 超级管理员 - 所有权限
  superadmin: [
    ...baseRoutes,
    {
      id: 'jiankong',
      path: '/jiankong',
      name: 'jiankong',
      component: 'Jiankong',
      meta: {
        title: '视频监控',
        icon: 'fa fa-video-camera',
        requiresAuth: true,
        sort: 2
      }
    },
    {
      id: 'baojing',
      path: '/baojing',
      name: 'baojing',
      component: 'Baojing',
      meta: {
        title: '报警管理',
        icon: 'fa fa-bell',
        requiresAuth: true,
        sort: 3
      }
    },
    {
      id: 'analyse',
      path: '/analyse',
      name: 'analyse',
      component: 'Analyse',
      meta: {
        title: '数据分析',
        icon: 'fa fa-line-chart',
        requiresAuth: true,
        sort: 4
      }
    },
    {
      id: 'device',
      path: '/device',
      name: 'device',
      component: 'Device',
      meta: {
        title: '设备管理',
        icon: 'fa fa-desktop',
        requiresAuth: true,
        sort: 5
      }
    },
    {
      id: 'usermanagement',
      path: '/usermanagement',
      name: 'usermanagement',
      component: 'Userm',
      meta: {
        title: '用户管理',
        icon: 'fa fa-users',
        requiresAuth: true,
        roles: ['superadmin'],
        sort: 6
      }
    },
    {
      id: 'setting',
      path: '/setting',
      name: 'setting',
      component: 'Setting',
      meta: {
        title: '系统设置',
        icon: 'fa fa-cog',
        requiresAuth: true,
        roles: ['superadmin'],
        sort: 7
      }
    }
  ],
  
  // 管理员 - 除用户管理和系统设置外的所有权限
  admin: [
    ...baseRoutes,
    {
      id: 'jiankong',
      path: '/jiankong',
      name: 'jiankong',
      component: 'Jiankong',
      meta: {
        title: '视频监控',
        icon: 'fa fa-video-camera',
        requiresAuth: true,
        sort: 2
      }
    },
    {
      id: 'baojing',
      path: '/baojing',
      name: 'baojing',
      component: 'Baojing',
      meta: {
        title: '报警管理',
        icon: 'fa fa-bell',
        requiresAuth: true,
        sort: 3
      }
    },
    {
      id: 'analyse',
      path: '/analyse',
      name: 'analyse',
      component: 'Analyse',
      meta: {
        title: '数据分析',
        icon: 'fa fa-line-chart',
        requiresAuth: true,
        sort: 4
      }
    },
    {
      id: 'device',
      path: '/device',
      name: 'device',
      component: 'Device',
      meta: {
        title: '设备管理',
        icon: 'fa fa-desktop',
        requiresAuth: true,
        sort: 5
      }
    }
  ]
}

export default [
  {
    url: '/api/getRouters',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const { role = 'admin' } = query
      
      // 根据角色返回对应的路由配置
      const routes = roleRoutes[role] || roleRoutes.admin
      
      // 按sort字段排序
      const sortedRoutes = routes.sort((a, b) => (a.meta.sort || 0) - (b.meta.sort || 0))
      
      return {
        code: 200,
        message: '获取路由成功',
        data: {
          routes: sortedRoutes,
          permissions: routes.map(route => route.name)
        }
      }
    }
  }
] as MockMethod[]

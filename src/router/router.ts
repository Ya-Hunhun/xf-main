import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'
// import { useRouterStore } from '@/store/router'
// import { onMounted } from 'vue'

// 默认视图到路由路径的映射
const DEFAULT_VIEW_ROUTES = {
  'dashboard': '/dashboard',
  'monitoring': '/jiankong',
  'alerts': '/baojing', 
  'analytics': '/analyse'
} as const

// 获取用户设置的默认视图路径
export const getDefaultViewRoute = (): string => {
  try {
    const savedDefaultView = localStorage.getItem('defaultView')
    if (savedDefaultView && savedDefaultView in DEFAULT_VIEW_ROUTES) {
      return DEFAULT_VIEW_ROUTES[savedDefaultView as keyof typeof DEFAULT_VIEW_ROUTES]
    }
  } catch (error) {
    console.error('获取默认视图设置失败:', error)
  }
  return '/dashboard' // 默认返回控制面板
}

// 保存默认视图设置
export const setDefaultView = (viewType: keyof typeof DEFAULT_VIEW_ROUTES): void => {
  try {
    localStorage.setItem('defaultView', viewType)
    console.log('默认视图设置已保存:', viewType)
  } catch (error) {
    console.error('保存默认视图设置失败:', error)
  }
}

// 获取当前默认视图设置
export const getCurrentDefaultView = (): string => {
  try {
    return localStorage.getItem('defaultView') || 'dashboard'
  } catch (error) {
    console.error('获取当前默认视图设置失败:', error)
    return 'dashboard'
  }
}

// 静态路由配置（不需要权限的路由）
const staticRoutes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../view/Login.vue'),
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/mainview',
    name: 'mainview',
    component: () => import('../view/Mainview.vue'),
    meta: {
      requiresAuth: true
    },
    redirect: () => {
      // 动态重定向到用户设置的默认视图
      return getDefaultViewRoute()
    },
    children: [] // 动态路由将添加到这里
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../view/Login.vue'), // 404页面暂时重定向到登录页
    meta: {
      title: '页面不存在',
      requiresAuth: false
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(_to, _from, savedPosition) {
    // 如果有保存的位置（比如通过浏览器后退按钮），则恢复到该位置
    if (savedPosition) {
      return savedPosition
    }
    // 否则滚动到顶部
    return { top: 0 }
  },
  routes: staticRoutes
})

// 动态添加路由的函数
export const addDynamicRoutes = (routes: any[]) => {
  const mainviewRoute = router.getRoutes().find(route => route.name === 'mainview')
  if (mainviewRoute) {
    // 清除现有的动态路由
    const existingChildren = mainviewRoute.children || []
    existingChildren.forEach(child => {
      if (child.name && child.name !== 'mainview') {
        router.removeRoute(child.name)
      }
    })
    
    // 添加新的动态路由
    routes.forEach(route => {
      // console.log(' 添加路由:', route.name, route.path)
      router.addRoute('mainview', route)
    })
    
    console.log(' 动态路由添加成功:', routes)
    console.log(' 当前所有路由:', router.getRoutes().map(r => ({ name: r.name, path: r.path })))
  }
}



// 检查路由权限
const hasRoutePermission = (route: any, userPermissions: string[], userRole: string): boolean => {
  // 如果路由不需要权限验证，直接通过
  if (!route.meta?.requiresAuth) {
    return true
  }
  // 如果路由指定了特定角色要求
  if (route.meta?.roles && Array.isArray(route.meta.roles)) {
    // return route.meta.roles.includes(userRole)
    return true
  }
  // 检查是否有对应的权限
  if (route.name && userPermissions.includes(route.name)) {
    return true
  }
  
  return true
}

// 路由守卫：使用 Pinia store
router.beforeEach(async (to, from, next) => {
  console.log('路由守卫:', { to: to.path, from: from.path })
  
  const userStore = useUserStore()
  
  const isLoggedIn = userStore.isLoggedIn
  const whiteList = ['/login'] // 不需要登录就可以访问的页面

  if (isLoggedIn) {
    if (to.path === '/login') {
      // 如果已经登录，还想去登录页，则重定向到用户设置的默认视图
      const defaultRoute = getDefaultViewRoute()
      next({ path: defaultRoute })
    } else if (to.path === '/mainview') {
      // 如果访问 /mainview，重定向到用户设置的默认视图
      const defaultRoute = getDefaultViewRoute()
      next({ path: defaultRoute })
    } else if (to.path === '/') {
      // 如果访问根路径且已登录，重定向到用户设置的默认视图
      const defaultRoute = getDefaultViewRoute()
      next({ path: defaultRoute })
    } else {
      // 如果已经登录，但没有用户信息（比如用户刚刷新页面），则获取用户信息
      // if (!userStore.userInfo) {
      //   try {
      //     await userStore.fetchUserInfo()
      //   } catch (error) {
      //     // 如果获取用户信息失败（比如token失效），则登出并跳转到登录页
      //     userStore.logout()
      //     next({ path: '/login' })
      //     return
      //   }
      // }
      
      // 如果还没有加载动态路由，则加载
      // if (!userStore.routesLoaded) {
      //   try {
      //     const dynamicRoutes = await userStore.generateRoutes()
      //     addDynamicRoutes(dynamicRoutes)
          
      //     // 重新导航到目标路由
      //     next({ ...to, replace: true })
      //     return
      //   } catch (error) {
      //     console.error('加载动态路由失败:', error)
      //     // 如果加载动态路由失败，跳转到默认页面
      //     const defaultRoute = getDefaultViewRoute()
      //     next({ path: defaultRoute })
      //     return
      //   }
      // }

      // if(!userStore.routesLoaded){
      //     const dynamicRoutes = RouterStore.route
      //     addDynamicRoutes(dynamicRoutes)
      //     next({ ...to, replace: true })
      //     return
      // }
      
      // 检查路由权限
      if (to.meta?.requiresAuth) {
        console.log(' 检查路由权限:', {
          路由: to.path,
          路由名: to.name,
          用户角色: userStore.userRole,
          用户权限: userStore.userPermissions,
          路由meta: to.meta
        })
        
        const hasPermission = hasRoutePermission(
          to, 
          userStore.userPermissions, 
          userStore.userRole || ''
        )
        
        console.log(' 权限检查结果:', hasPermission)
        
        if (!hasPermission) {
          console.warn(' 用户无权限访问该路由:', to.path)
          // 无权限访问，重定向到默认页面
          const defaultRoute = getDefaultViewRoute()
          next({ path: defaultRoute })
          return
        }
      }
      
      next() // 有权限，正常跳转
    }
  } else {
    // 未登录
    if (whiteList.includes(to.path)) {
      // 在白名单内，直接放行
      next()
    } else {
      // 不在白名单内，重定向到登录页
      next(`/login?redirect=${to.path}`)
    }
  }
})

export default router
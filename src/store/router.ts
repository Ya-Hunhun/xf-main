import { defineStore } from 'pinia'

export const useRouterStore = defineStore('router',{
    state: () => ({
        route:[
            {
                id: 'dashboard',
                path: '/dashboard',
                name: 'dashboard',
                component: () => import('../view/inside/Dashboard.vue'),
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
                component: () => import('../view/inside/Profile.vue'),
                meta: {
                    title: '个人中心',
                    icon: 'fa fa-user-circle',
                    requiresAuth: true,
                    sort: 99
                }
            },
            // {
            //     id: 'systems',
            //     path: '/systems',
            //     name: 'systems',
            //     component: () => import('../view/Systems.vue'),
            //     meta: {
            //         title: '系统',
            //         icon: 'fa fa-user-circle',
            //         requiresAuth: true,
            //         sort: 99
            //     }
            // },
            {
                id: 'jiankong',
                path: '/jiankong',
                name: 'jiankong',
                component: () => import('../view/inside/Jiankong.vue'),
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
                component: () => import('../view/inside/Baojing.vue'),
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
                component: () => import('../view/inside/Analyse.vue'),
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
                component: () => import('../view/inside/Device.vue'),
                meta: {
                    title: '设备管理',
                    icon: 'fa fa-desktop',
                    requiresAuth: true,
                    sort: 5
                }
            },
            {
                id: 'region',
                path: '/region',
                name: 'region',
                component: () => import('../view/inside/Region.vue'),
                meta: {
                    title: '区域管理',
                    icon: 'fa  fa-layer-group',
                    requiresAuth: true,
                    sort: 6
                }
            },
            {
                id: 'camera',
                path: '/camera',
                name: 'camera',
                component: () => import('../view/inside/Camera.vue'),
                meta: {
                    title: '摄像头管理',
                    icon: 'fa  fa-video',
                    requiresAuth: true,
                    sort: 7
                }
            },
            {
                id: 'usermanagement',
                path: '/usermanagement',
                name: 'usermanagement',
                component: () => import('../view/inside/Userm.vue'),
                meta: {
                    title: '用户管理',
                    icon: 'fa fa-users',
                    requiresAuth: true,
                    roles: ['superadmin'],
                    sort: 8
                }
            },
            {
                id: 'setting',
                path: '/setting',
                name: 'setting',
                component: () => import('../view/inside/Setting.vue'),
                meta: {
                    title: '系统设置',
                    icon: 'fa fa-cog',
                    requiresAuth: true,
                    roles: ['superadmin'],
                    sort: 9
                }
            },
            {
                id: 'test',
                path: '/test',
                name: 'test',
                component: () => import('../view/test.vue'),
                meta: {
                    title: '可视化大屏',
                    icon: 'fa fa-database',
                    requiresAuth: true,
                    roles: ['superadmin'],
                    sort: 9,
                    fullScreen: true
                }
            }
        ]
      }),
})
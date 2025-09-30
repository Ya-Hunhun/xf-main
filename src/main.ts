import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router/router'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import DataVVue3 from '@kjgl77/datav-vue3'

// 将自动注册所有组件为全局组件

const app = createApp(App)
const pinia = createPinia()
// 添加持久化插件
pinia.use(piniaPluginPersistedstate)

// 先初始化 Pinia，再初始化路由
app.use(pinia)
app.use(router)
app.use(DataVVue3)

app.mount('#app')

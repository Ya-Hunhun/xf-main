<template>
    <div class="font-inter bg-gray-100 text-gray-700 min-h-screen flex flex-col">
      <!-- 顶部导航栏 -->
      <Header :scrollY="scrollY" :isSidebarCollapsed="isSidebarCollapsed" @toggleSidebar="toggleSidebar" />
  
      <!-- 主要内容区 -->
      <div class="flex flex-1 pt-16">
        <!-- 侧边导航 -->
        <Aside :isSidebarCollapsed="isSidebarCollapsed" />
  
        <!-- 主内容容器 -->
        <div class="flex-1 transition-all duration-300 flex flex-col min-h-0"
             :class="isSidebarCollapsed ? 'ml-16' : 'ml-64'">
          <!-- 页面内容 -->
          <main class="flex-1 flex flex-col">
              <div class="flex-1">
                <slot></slot>
              </div>
              <!-- 页脚 -->
              <uiFooter />
          </main>
        </div>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue';
  import Header from './Header.vue';
  import Aside from './Aside.vue';
  import uiFooter from '../components/ui/uiFooter.vue';

  // 响应式数据
  const isSidebarCollapsed = ref<boolean>(
    typeof window !== 'undefined' 
      ? localStorage.getItem('isSidebarCollapsed') === 'true' || window.innerWidth < 768
      : false
  );
  const scrollY = ref<number>(0);

  // 切换侧边栏状态
  const toggleSidebar = () => {
    console.log('切换前状态:', isSidebarCollapsed.value);
    isSidebarCollapsed.value = !isSidebarCollapsed.value;
    console.log('切换后状态:', isSidebarCollapsed.value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('isSidebarCollapsed', isSidebarCollapsed.value.toString());
      console.log('保存到 localStorage:', isSidebarCollapsed.value.toString());
      
      // 发送自定义事件通知其他组件
      window.dispatchEvent(new CustomEvent('sidebar-toggle', {
        detail: { collapsed: isSidebarCollapsed.value }
      }));
    }
  };

  // 处理窗口大小变化
  const handleResize = () => {
    if (typeof window !== 'undefined') {
      // 只在移动端自动收起，桌面端保持用户选择
      if (window.innerWidth < 768) {
        isSidebarCollapsed.value = true;
      }
    }
  };

  // 处理滚动事件
  const handleScroll = () => {
    if (typeof window !== 'undefined') {
      scrollY.value = window.scrollY;
    }
  };

  // 生命周期钩子
  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll);
    }
  });

  onUnmounted(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      }
  });
  </script>  

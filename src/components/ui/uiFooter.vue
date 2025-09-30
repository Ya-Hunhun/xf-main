<template>
        <footer class="bg-white py-6 border-t border-gray-200 mt-auto">
    <div class="container mx-auto px-4">
      <div class="relative flex flex-col md:flex-row md:items-center md:justify-center">
        <!-- 版权信息居中 -->
        <div class="flex flex-wrap justify-center text-sm text-gray-500">
          <div class="mx-3 mb-2">© 2025 科盾慧联. 保留所有权利.</div>
          <div class="mx-3 mb-2">版本: {{ version }}</div>
          <div class="mx-3 mb-2">上次更新: {{ lastUpdate }}</div>
        </div>
        <!-- 帮助链接绝对定位到右边 -->
        <div class="flex mt-4 md:mt-0 justify-center md:absolute md:right-0 md:top-1/2 md:transform md:-translate-y-1/2">
          <a href="#" class="text-gray-400 hover:text-gray-600 mx-3">
            <i class="fa-solid fa-circle-question"></i>
            <span class="ml-1">帮助</span>
          </a>
          <a href="#" class="text-gray-400 hover:text-gray-600 mx-3">
            <i class="fa-solid fa-envelope"></i>
            <span class="ml-1">联系我们</span>
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>
<script setup lang="ts">
import { ref } from 'vue';

// 从环境变量读取版本和更新时间
const version = ref<string>(import.meta.env.VITE_APP_VERSION);
const lastUpdate = ref<string>(import.meta.env.VITE_LAST_UPDATE);

</script>
<style scoped>

</style>
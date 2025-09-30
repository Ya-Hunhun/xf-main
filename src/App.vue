<script setup lang="ts">
</script>

  <template>
    <router-view></router-view>
</template>

<style>
  /* 全局隐藏滚动条 - 确保在刷新时也生效 */
  html, body {
    overflow-x: hidden !important;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }

  html::-webkit-scrollbar,
  body::-webkit-scrollbar {
    display: none !important;
  }

  /* 隐藏所有容器的滚动条 */
  * {
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }

  *::-webkit-scrollbar {
    display: none !important;
  }
</style>

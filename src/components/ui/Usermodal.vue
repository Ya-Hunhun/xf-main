<template>
  <div class="absolute top-12 right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-50 overflow-hidden border border-gray-100">
    <div class="py-2">
      <a href="#" @click.prevent="handleNavigation('profile')"
         class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
         <i class="fa-solid fa-circle-user w-4 mr-3"></i>
        <span>个人中心</span>
      </a>
      <a href="#" @click.prevent="handleLogout"
         class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
        <i class="fa fa-sign-out w-4 mr-3"></i>
        <span>退出登录</span>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['navigate', 'logout'])

const handleNavigation = (target: string) => {
  emit('navigate', target)
}

const handleLogout = () => {
  emit('logout')
}
</script>

<style scoped>

</style>
<template>
    <div>
    <template v-if="!route.meta.fullScreen">
      <DefaultLayout>
        <template #default>
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </template>
      </DefaultLayout>
    </template>

    <template v-else>
      <!-- 全屏模式：不使用 DefaultLayout -->
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </template>

    <AlarmMsg  ref="notify" ></AlarmMsg>

  </div>
</template>

<script setup lang="ts">
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { useRoute } from 'vue-router'
import AlarmMsg from '@/components/AlarmMsg.vue';


const route = useRoute()


</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
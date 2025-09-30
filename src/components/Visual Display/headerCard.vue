<template>
  <div class="text-white relative">
    <dv-decoration3
      v-if="showDecoration"
      class="absolute top-10 left-4"
      style="width:250px; height:30px;"
    />
    <div
      class="reactive w-600 h-20 container mx-auto px-6 py-4 text-center justify-between z-10"
    >
      <h1 class="text-3xl text-center font-extrabold tracking-tight">
        消防隐患监测预警平台
      </h1>
      <dv-decoration5
        v-if="showDecoration"
        class="absolute top-2 left-1/2 w-full -translate-x-1/2"
        style=" height:100px;"
        :dur="3"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const showDecoration = ref(true)
</script>

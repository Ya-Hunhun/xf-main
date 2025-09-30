<template>
  <div 
    class="relative w-full h-screen overflow-hidden "
    :class="backgroundColor"
    @click="handleClick"
  >
    <!-- 扩散动画元素 -->
    <div
      v-for="(ripple, index) in ripples"
      :key="index"
      :style="getRippleStyle(ripple)"
      class="absolute rounded-full opacity-50 transition-all duration-1000 ease-out"
        @transitionend="removeRipple(index)"
     
    />
    <!-- 提示文字 -->
    <div class="absolute inset-0 flex items-center justify-center text-white text-xl font-medium">
      点击屏幕任意位置查看扩散效果
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

// 定义涟漪效果的接口
interface Ripple {
  x: number;
  y: number;
  size: number;
  maxSize: number;
  visible: boolean;
  color: string;
}

// 存储所有涟漪效果
const ripples = ref<Ripple[]>([]);
const backgroundColor = ref("bg-gray-900");

//
const colors = [
  "rgba(255,99,71,0.5)",   // tomato
  "rgba(30,144,255,0.5)",  // dodgerblue
  "rgba(60,179,113,0.5)",  // mediumseagreen
  "rgba(255,215,0,0.5)",   // gold
  "rgba(186,85,211,0.5)"   // mediumorchid
];

const getRandomColor = () => {
  return colors[Math.floor(Math.random() * colors.length)];
};
// 处理点击事件
const handleClick = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement;
  const rect = target.getBoundingClientRect();
  
  // 计算点击位置相对于组件的坐标
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // 计算需要扩散的最大尺寸（对角线长度）
  const width = rect.width;
  const height = rect.height;
  const maxSize = Math.sqrt(width * width + height * height) * 2;

  // 添加新的涟漪效果
  ripples.value.push({
    x,
    y,
    size: 0,
    maxSize,
    visible: true,
    color:getRandomColor()
  });
  
  // 触发动画 - 在下一帧设置最终大小
  setTimeout(() => {
    const lastIndex = ripples.value.length - 1;
    if (lastIndex >= 0) {
      ripples.value[lastIndex].size = maxSize;
    }
  }, 10);
};

// 计算涟漪的样式
const getRippleStyle = (ripple: Ripple) => ({
  left: `${ripple.x}px`,
  top: `${ripple.y}px`,
  width: `${ripple.size}px`,
  height: `${ripple.size}px`,
  transform: `translate(-50%, -50%)`,
  opacity: ripple.visible ? 0.5 : 0,
  backgroundColor:ripple.color ,  // 控制颜色
});

// 动画结束后移除涟漪
const removeRipple = (index: number) => {
  // 先隐藏涟漪
  const rippleColor = ripples.value[index].color;

  if (ripples.value[index]) {
    ripples.value[index].visible = false;
    
    // 延迟移除DOM元素，确保透明度动画完成
    setTimeout(() => {
      ripples.value.splice(index, 1);
      backgroundColor.value = rippleColor;
      console.log(backgroundColor,'================')
    }, 300);
  }
};
</script>

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteMockServe } from 'vite-plugin-mock'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // 根据不同的命令返回不同的配置
  if (command === 'serve') {
    // 开发环境配置
    return {
      plugins: [
        vue(),
        tailwindcss(),
        viteMockServe({
          // 默认
          mockPath: 'src/mock',
          enable: true,
        }),
        AutoImport({
        resolvers: [ElementPlusResolver()],
        }),
        Components({
          resolvers: [ElementPlusResolver()],
        }),
      ],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, 'src'),
        },
      },
      server: {
        port: 3000,
        open: true,
        cors: true,
        // 代理配置 - 解决跨域问题
        proxy: {
          
        }
      },
    }
  } else {
    // command === 'build'
    // 生产环境配置
    return {
      plugins: [vue(), tailwindcss()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, 'src'),
        },
      },
      optimizeDeps: {
        // 开发时 解决这些commonjs包转成esm包
        include: [
          "@jiaminghi/c-render",
          "@jiaminghi/c-render/lib/plugin/util",
          "@jiaminghi/charts/lib/util/index",
          "@jiaminghi/charts/lib/util",
          "@jiaminghi/charts/lib/extend/index",
          "@jiaminghi/charts",
          "@jiaminghi/color",
        ],
      },
      build: {
        // 生产环境构建配置
        outDir: 'dist',
        sourcemap: false,
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: true,
            drop_debugger: true,
          },
        },
        commonjsOptions: {
          include: [
            /node_modules/, // 必须包含
          ],
        },
      },
    }
  }
})

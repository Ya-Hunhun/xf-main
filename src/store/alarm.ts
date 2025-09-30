import { defineStore } from 'pinia'
import { ref,} from 'vue'
import { getAlarmStatistics } from '../api/baojing/baojing'
import type { AlarmItem } from '../api/baojing/type'
// import { alarmWebSocket } from '../websocket'
// import type { WebSocketMessage } from '../websocket'

export const useAlarmStore = defineStore('alarm', () => {
  // 状态
  const unhandledCount = ref(0)
  const initialized = ref(false)
  
  // 新报警事件监听器
  const newAlarmListeners = ref<Set<(alarm: AlarmItem) => void>>(new Set())

  // 更新未处理报警数量
  const updateUnhandledCount = async (customCount?: number) => {
    try {
      if (customCount !== undefined) {
        // 如果提供了自定义数量，直接使用
        unhandledCount.value = customCount
        console.log('📊 更新未处理报警数量(自定义):', unhandledCount.value)
      } else {
        // 否则从API获取
        const stats = await getAlarmStatistics()
        // unhandledCount.value = stats.unhandled
        console.log('📊 更新未处理报警数量(API):', unhandledCount.value)
      }
    } catch (error) {
      console.error('获取报警统计失败:', error)
    }
  }

  // 直接设置未处理报警数量
  const setUnhandledCount = (count: number) => {
    unhandledCount.value = count
    console.log('📊 设置未处理报警数量:', unhandledCount.value)
  }

  // 调试：获取当前状态
  const getDebugInfo = () => {
    return {
      // wsConnected: alarmWebSocket.isConnected,
      initialized: initialized.value,
      listenerCount: newAlarmListeners.value.size,
      unhandledCount: unhandledCount.value,
      // connectionStatus: alarmWebSocket.connectionStatus
    }
  }

  // 处理WebSocket消息
  // const handleWebSocketMessage = (message: WebSocketMessage) => {
  //   console.log('📨 AlarmStore收到WebSocket消息:', message)
    
  //   switch (message.type) {
  //     case 'new_alarm':
  //       // 有新报警时，未处理数量+1
  //       unhandledCount.value += 1
  //       console.log('🚨 新报警，未处理数量更新为:', unhandledCount.value)
        
  //       // 广播新报警事件给所有监听器
  //       if (message.data) {
  //         console.log('📢 广播新报警事件给', newAlarmListeners.value.size, '个监听器')
  //         console.log('📢 新报警数据:', message.data)
  //         if (newAlarmListeners.value.size === 0) {
  //           console.warn('⚠️ 没有注册的新报警监听器！')
  //         }
  //         let listenerIndex = 0
  //         newAlarmListeners.value.forEach(listener => {
  //           listenerIndex++
  //           try {
  //             console.log(`📢 调用监听器 ${listenerIndex}`)
  //             listener(message.data)
  //           } catch (error) {
  //             console.error(`新报警监听器 ${listenerIndex} 执行失败:`, error)
  //           }
  //         })
  //       } else {
  //         console.warn('⚠️ 新报警消息没有 data 字段')
  //       }
  //       break
  //     case 'alarm_handled':
  //       // 报警被处理时，重新获取统计数据
  //       updateUnhandledCount()
  //       break
  //     case 'heartbeat':
  //       // 心跳消息，保持连接
  //       break
  //     default:
  //       // console.log('未知消息类型:', message.type)
  //       break
  //   }
  // }

  // 添加新报警监听器
  const addNewAlarmListener = (listener: (alarm: AlarmItem) => void) => {
    newAlarmListeners.value.add(listener)
    console.log('🎧 添加新报警监听器，当前监听器数量:', newAlarmListeners.value.size)
    // console.log('🎧 WebSocket连接状态:', alarmWebSocket.isConnected)
  }

  // 移除新报警监听器
  const removeNewAlarmListener = (listener: (alarm: AlarmItem) => void) => {
    newAlarmListeners.value.delete(listener)
    console.log('🎧 移除新报警监听器，当前监听器数量:', newAlarmListeners.value.size)
  }

  // 初始化
  const init = async () => {
    if (initialized.value) {
      // console.log('📊 AlarmStore已经初始化，跳过重复初始化')
      return
    }
    
    // console.log('📊 开始初始化AlarmStore')
    initialized.value = true
    
    // 首次加载统计数据
    await updateUnhandledCount()
    
    // 连接WebSocket并设置消息处理器
    // alarmWebSocket.onMessage(handleWebSocketMessage)
    // await alarmWebSocket.connect()
    
    // 监听页面可见性变化，确保WebSocket始终连接
    // if (typeof document !== 'undefined') {
    //   document.addEventListener('visibilitychange', () => {
    //     if (!document.hidden && !alarmWebSocket.isConnected) {
    //       console.log('🔄 页面重新可见，检查WebSocket连接状态')
    //       setTimeout(() => {
    //         if (!alarmWebSocket.isConnected) {
    //           console.log('🔄 页面可见时重连WebSocket')
    //           alarmWebSocket.connect()
    //         }
    //       }, 1000)
    //     }
    //   })
    // }
  }

  // 清理资源 - 保持WebSocket连接，只清理其他资源
  const cleanup = () => {
    console.log('🧹 AlarmStore cleanup调用 - 保持WebSocket连接不断开')
    // 不断开WebSocket连接，让它保持活跃状态
  }

  return {
    // 状态
    unhandledCount,
    // wsConnected: computed(() => alarmWebSocket.isConnected),
    
    // 方法
    updateUnhandledCount,
    setUnhandledCount,
    addNewAlarmListener,
    removeNewAlarmListener,
    getDebugInfo,
    init,
    cleanup
  }
}) 
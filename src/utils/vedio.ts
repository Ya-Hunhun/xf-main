// useFlvPlayer.ts
import flvjs from 'flv.js'

// 存储所有播放器实例
const playersMap = new Map<string, flvjs.Player>()
// 存储回调，便于解绑
const errorHandlers = new Map<string, (type: any, detail: any) => void>()

export function useFlvPlayer() {
  /** 播放视频 */
  const playVideo = (videoId: string, url: string, handleReconnect?: () => void) => {
    const videoEl = document.getElementById(videoId) as HTMLVideoElement | null
    if (!videoEl) {
      console.warn(`未找到 video 元素: ${videoId}`)
      return
    }

    // 如果已有旧实例，先销毁
    destroyPlayer(videoId)

    // 创建新实例
    const player = flvjs.createPlayer({ type: 'flv', url })
    player.attachMediaElement(videoEl)
    player.load()

    // 事件回调
    const onError = (errorType: any, errorDetail: any) => {
      console.error('播放器错误', { videoId, errorType, errorDetail })
      if (errorType === flvjs.ErrorTypes.NETWORK_ERROR && handleReconnect) {
        console.log(`尝试重连视频 ${videoId} ...`)
        handleReconnect()
      }
    }

    player.on(flvjs.Events.ERROR, onError)
    errorHandlers.set(videoId, onError)

    // 等待视频就绪后再 play，避免 null.play 报错
    videoEl.addEventListener(
      'canplay',
      () => {
        Promise.resolve(player.play()).catch(err => {
          console.warn(`video ${videoId} play() failed`, err)
        })
      },
      { once: true }
    )

    playersMap.set(videoId, player)
    console.log(`播放器已创建: ${videoId}`)
    return true
  }

  /** 销毁播放器 */
  const destroyPlayer = (videoId: string) => {
    const player = playersMap.get(videoId)
    if (!player) return

    // 移除事件监听
    const errorHandler = errorHandlers.get(videoId)
    if (errorHandler) {
      player.off(flvjs.Events.ERROR, errorHandler)
      errorHandlers.delete(videoId)
    }

    // 严格销毁顺序，延迟防止 SourceBuffer 异常
    player.pause()
    player.unload()
    setTimeout(() => {
      player.detachMediaElement()
      player.destroy()
    }, 50)

    playersMap.delete(videoId)

    const videoEl = document.getElementById(videoId) as HTMLVideoElement | null
    if (videoEl) {
      videoEl.src = ''
      videoEl.load()
    }

    console.log(`播放器已销毁: ${videoId}`)
  }

  return {
    playVideo,
    destroyPlayer,
  }
}

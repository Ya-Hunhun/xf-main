// 统一导出设置相关的 API 和类型

export * from './setting'
export * from './type'

// 默认导出主要的 API 函数
export {
  setSmsNotification,
  getLoginRecords
} from './setting'
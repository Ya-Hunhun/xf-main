import type { MockMethod } from 'vite-plugin-mock'
// import Mock from 'mockjs'

// 模拟摄像头数据
const mockCameras = [
  {
    id: 1,
    name: '办公区域A摄像头1',
    sn: '34020000001320000075',
    type: 'IP摄像头',
    status: 'online',
    ip: '192.168.1.101',
    time: '2025-01-18 09:00:00',
    alert: false
  },
  {
    id: 2,
    name: '办公区域A摄像头2',
    sn: '34020000001320000076',
    type: 'IP摄像头',
    status: 'offline',
    ip: '192.168.1.102',
    time: '2025-01-18 08:30:00',
    alert: true,
    alertMessage: '设备离线'
  },
  {
    id: 3,
    name: '仓库区域B摄像头1',
    sn: '34020000001320000077',
    type: 'IP摄像头',
    status: 'online',
    ip: '192.168.1.103',
    time: '2025-01-18 09:00:00',
    alert: false
  },
  {
    id: 4,
    name: '仓库区域B摄像头2',
    sn: '34020000001320000078',
    type: 'IP摄像头',
    status: 'online',
    ip: '192.168.1.104',
    time: '2025-01-18 09:00:00',
    alert: false
  }
]

// 模拟摄像头树结构数据
let mockCameraTree = [
  {
    id: 'area-1',
    name: '办公区域A',
    parentId: null,
    nodeType: 'folder',
    cameras: [mockCameras[0], mockCameras[1]],
    createTime: '2025-01-15 10:00:00',
    updateTime: '2025-01-18 09:00:00'
  },
  {
    id: 'area-2',
    name: '仓库区域B',
    parentId: null,
    nodeType: 'folder',
    cameras: [mockCameras[2], mockCameras[3]],
    createTime: '2025-01-15 10:00:00',
    updateTime: '2025-01-18 09:00:00'
  },
  {
    id: 'area-3',
    name: '生产车间C',
    parentId: null,
    nodeType: 'folder',
    cameras: [],
    createTime: '2025-01-15 10:00:00',
    updateTime: '2025-01-18 09:00:00'
  }
]

// 获取摄像头树
const getCameraTreeMock: MockMethod = {
  url: '/api/cameratree',
  method: 'get',
  response: () => {
    console.log(' Mock: 获取摄像头树数据')
    return {
      success: true,
      data: mockCameraTree,
      message: '获取摄像头树数据成功'
    }
  }
}

// 更新摄像头树
const updateCameraTreeMock: MockMethod = {
  url: '/api/cameratree',
  method: 'post',
  response: ({ body }: { body: any }) => {
    console.log(' Mock: 更新摄像头树数据', body)
    if (body.areas) {
      mockCameraTree = body.areas
    }
    return {
      success: true,
      data: mockCameraTree,
      message: '更新摄像头树数据成功'
    }
  }
}

// 添加节点
const addNodeMock: MockMethod = {
  url: '/api/cameratree/node',
  method: 'post',
  response: ({ body }: { body: any }) => {
    console.log(' Mock: 添加节点', body)
    
    const { name, type, parentId, sn, ip } = body
    
    if (type === 'folder') {
      // 添加文件夹
      const newFolder = {
        id: `area-${Date.now()}`,
        name,
        parentId: parentId || null,
        nodeType: type,
        cameras: [],
        createTime: new Date().toLocaleString('zh-CN'),
        updateTime: new Date().toLocaleString('zh-CN')
      }
      mockCameraTree.push(newFolder)
      
      return {
        success: true,
        data: newFolder,
        message: '添加文件夹成功'
      }
    } else if (type === 'camera') {
      // 添加摄像头
      const newCamera = {
        id: Date.now(),
        name,
        sn: sn || `${Date.now()}`,
        type: 'IP摄像头',
        status: 'offline',
        ip: ip || '192.168.1.100',
        time: new Date().toLocaleString('zh-CN'),
        alert: false
      }
      
      // 找到父区域并添加摄像头
      if (parentId) {
        const parentArea = mockCameraTree.find(area => area.id === parentId)
        if (parentArea) {
          parentArea.cameras.push(newCamera)
          parentArea.updateTime = new Date().toLocaleString('zh-CN')
        }
      }
      
      return {
        success: true,
        data: newCamera,
        message: '添加摄像头成功'
      }
    }
    
    return {
      success: false,
      message: '未知的节点类型'
    }
  }
}

// 删除节点
const deleteNodeMock: MockMethod = {
  url: '/api/cameratree/node',
  method: 'delete',
  response: ({ body }: { body: any }) => {
    console.log(' Mock: 删除节点', body)
    
    const { id, type } = body
    
    if (type === 'folder') {
      // 删除文件夹
      const index = mockCameraTree.findIndex(area => area.id === id)
      if (index !== -1) {
        mockCameraTree.splice(index, 1)
        return {
          success: true,
          message: '删除文件夹成功'
        }
      }
    } else if (type === 'camera') {
      // 删除摄像头
      for (const area of mockCameraTree) {
        const cameraIndex = area.cameras.findIndex((camera: any) => camera.id.toString() === id)
        if (cameraIndex !== -1) {
          area.cameras.splice(cameraIndex, 1)
          area.updateTime = new Date().toLocaleString('zh-CN')
          return {
            success: true,
            message: '删除摄像头成功'
          }
        }
      }
    }
    
    return {
      success: false,
      message: '节点不存在'
    }
  }
}

// 更新摄像头状态
const updateCameraStatusMock: MockMethod = {
  url: '/api/cameratree/device/status',
  method: 'put',
  response: ({ body }: { body: any }) => {
    console.log(' Mock: 更新摄像头状态', body)
    
    const { sn, status, time, alert, alertMessage } = body
    
    // 查找并更新摄像头状态
    for (const area of mockCameraTree) {
      const camera = area.cameras.find((cam: any) => cam.sn === sn)
      if (camera) {
        camera.status = status
        if (time) camera.time = time
        if (alert !== undefined) camera.alert = alert
        if (alertMessage) camera.alertMessage = alertMessage
        
        area.updateTime = new Date().toLocaleString('zh-CN')
        
        return {
          success: true,
          data: camera,
          message: '更新摄像头状态成功'
        }
      }
    }
    
    return {
      success: false,
      message: '摄像头不存在'
    }
  }
}

// 批量更新摄像头状态
const batchUpdateCameraStatusMock: MockMethod = {
  url: '/api/cameratree/device/batch-status',
  method: 'put',
  response: ({ body }: { body: any }) => {
    console.log('📡 Mock: 批量更新摄像头状态', body)
    
    const { cameras } = body
    let updatedCount = 0
    
    cameras.forEach((updateData: any) => {
      const { sn, status, time, alert, alertMessage } = updateData
      
      for (const area of mockCameraTree) {
        const camera = area.cameras.find((cam: any) => cam.sn === sn)
        if (camera) {
          camera.status = status
          if (time) camera.time = time
          if (alert !== undefined) camera.alert = alert
          if (alertMessage) camera.alertMessage = alertMessage
          updatedCount++
          area.updateTime = new Date().toLocaleString('zh-CN')
          break
        }
      }
    })
    
    return {
      success: true,
      message: `批量更新摄像头状态成功，共更新 ${updatedCount} 个摄像头`
    }
  }
}

// 根据SN获取摄像头信息
const getCameraBySn: MockMethod = {
  url: '/api/cameratree/device/:sn',
  method: 'get',
  response: ({ url }: { url: string }) => {
    const sn = url.split('/').pop()
    console.log(' Mock: 根据SN获取摄像头信息', sn)
    
    for (const area of mockCameraTree) {
      const camera = area.cameras.find((cam: any) => cam.sn === sn)
      if (camera) {
        return {
          success: true,
          data: camera,
          message: '获取摄像头信息成功'
        }
      }
    }
    
    return {
      success: false,
      message: '摄像头不存在'
    }
  }
}

// 移动节点
const moveNodeMock: MockMethod = {
  url: '/api/cameratree/node/move',
  method: 'put',
  response: ({ body }: { body: any }) => {
    console.log(' Mock: 移动节点', body)
    
    const { nodeId, newParentId, nodeType } = body
    
    if (nodeType === 'folder') {
      const folder = mockCameraTree.find(area => area.id === nodeId)
      if (folder) {
        folder.parentId = newParentId || null
        folder.updateTime = new Date().toLocaleString('zh-CN')
        return {
          success: true,
          data: mockCameraTree,
          message: '移动文件夹成功'
        }
      }
    } else if (nodeType === 'camera') {
      // 查找并移动摄像头
      let camera = null
      let sourceArea = null
      
      for (const area of mockCameraTree) {
        const cameraIndex = area.cameras.findIndex((cam: any) => cam.id.toString() === nodeId)
        if (cameraIndex !== -1) {
          camera = area.cameras.splice(cameraIndex, 1)[0]
          sourceArea = area
          break
        }
      }
      
      if (camera && newParentId) {
        const targetArea = mockCameraTree.find(area => area.id === newParentId)
        if (targetArea) {
          targetArea.cameras.push(camera)
          targetArea.updateTime = new Date().toLocaleString('zh-CN')
          if (sourceArea) {
            sourceArea.updateTime = new Date().toLocaleString('zh-CN')
          }
          return {
            success: true,
            data: mockCameraTree,
            message: '移动摄像头成功'
          }
        }
      }
    }
    
    return {
      success: false,
      message: '移动节点失败'
    }
  }
}

// 重命名节点
const renameNodeMock: MockMethod = {
  url: '/api/cameratree/node/rename',
  method: 'put',
  response: ({ body }: { body: any }) => {
    console.log(' Mock: 重命名节点', body)
    
    const { nodeId, newName, nodeType } = body
    
    if (nodeType === 'folder') {
      const folder = mockCameraTree.find(area => area.id === nodeId)
      if (folder) {
        folder.name = newName
        folder.updateTime = new Date().toLocaleString('zh-CN')
        return {
          success: true,
          data: mockCameraTree,
          message: '重命名文件夹成功'
        }
      }
    } else if (nodeType === 'camera') {
      for (const area of mockCameraTree) {
        const camera = area.cameras.find((cam: any) => cam.id.toString() === nodeId)
        if (camera) {
          camera.name = newName
          area.updateTime = new Date().toLocaleString('zh-CN')
          return {
            success: true,
            data: mockCameraTree,
            message: '重命名摄像头成功'
          }
        }
      }
    }
    
    return {
      success: false,
      message: '重命名节点失败'
    }
  }
}

export default [
  getCameraTreeMock,
  updateCameraTreeMock,
  addNodeMock,
  deleteNodeMock,
  updateCameraStatusMock,
  batchUpdateCameraStatusMock,
  getCameraBySn,
  moveNodeMock,
  renameNodeMock
] as MockMethod[] 
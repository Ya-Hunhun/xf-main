import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'
import type {
  Device,
  DeviceListParams,
  DeviceStatsResponse,
  CreateDeviceParams,
  UpdateDeviceParams,
  ImportDeviceItem,
  DeviceTypeOption,
  ManufacturerOption,
  ProtocolOption
} from '../api/device/type'

// 生成设备列表数据
const generateDevices = (): Device[] => {
  const devices: Device[] = [
    {
      id: 1,
      serialNumber: 'SN001234567890',
      name: '摄像头-办公区域A',
      code: 'CAM-001',
      deviceType: '摄像头',
      model: 'DS-2CD3T45D-I5',
      manufacturer: '海康威视',
      gatewayId: 'GW001',
      imei: 'PcbpqWtBlbNli',
      ip: '192.168.1.101',
      location: '办公楼 1层',
      installationArea: '入口区域',
      installationTime: '2023-06-01 10:30:00',
      purchaseDate: '2023-05-15',
      protocol: 'GB28181',
      status: 'online',
      lastOnline: '2024-01-15 14:30:25',
      createTime: '2023-05-15 09:00:00',
      updateTime: '2024-01-15 14:30:25'
    },
    {
      id: 2,
      serialNumber: 'SN001234567891',
      name: '传感器-仓库区域B',
      code: 'SEN-002',
      deviceType: '传感器',
      model: 'SENSOR-001',
      manufacturer: '华为',
      gatewayId: 'GW002',
      imei: 'Ppz4lMw27EHsp',
      ip: '192.168.1.102',
      location: '仓库 2层',
      installationArea: '监控中心',
      installationTime: '2023-05-10 14:20:00',
      purchaseDate: '2023-04-20',
      protocol: 'ONVIF',
      status: 'online',
      lastOnline: '2024-01-15 14:29:10',
      createTime: '2023-04-20 08:30:00',
      updateTime: '2024-01-15 14:29:10'
    },
    {
      id: 3,
      serialNumber: 'SN001234567892',
      name: '网关-生产车间C',
      code: 'GW-003',
      deviceType: '网关',
      model: 'GATEWAY-PRO',
      manufacturer: '大华',
      gatewayId: 'GW003',
      imei: 'K7d2sP9qR3tU7',
      ip: '192.168.1.103',
      location: '车间 3层',
      installationArea: '仓库A区',
      installationTime: '2023-04-15 09:15:00',
      purchaseDate: '2023-03-10',
      protocol: 'RTSP',
      status: 'offline',
      lastOnline: '2024-01-15 13:45:10',
      createTime: '2023-03-10 10:00:00',
      updateTime: '2024-01-15 13:45:10'
    },
    {
      id: 4,
      serialNumber: 'SN001234567893',
      name: '摄像头-出入口D',
      code: 'CAM-004',
      deviceType: '摄像头',
      model: 'DS-2CD2T47G1-L',
      manufacturer: '海康威视',
      gatewayId: 'GW001',
      imei: 'M9k3fL8pN2vX6',
      ip: '192.168.1.104',
      location: '大门入口',
      installationArea: '入口区域',
      installationTime: '2023-07-20 16:00:00',
      purchaseDate: '2023-07-01',
      protocol: 'GB28181',
      status: 'maintenance',
      lastOnline: '2024-01-15 12:15:30',
      createTime: '2023-07-01 14:00:00',
      updateTime: '2024-01-15 12:15:30'
    },
    {
      id: 5,
      serialNumber: 'SN001234567894',
      name: '报警器-主楼层E',
      code: 'ALM-005',
      deviceType: '报警器',
      model: 'ALARM-X100',
      manufacturer: '霍尼韦尔',
      gatewayId: 'GW004',
      imei: 'Q5w8rT1uY4eP9',
      ip: '192.168.1.105',
      location: '主楼 1层',
      installationArea: '办公区域',
      installationTime: '2023-08-10 11:30:00',
      purchaseDate: '2023-07-25',
      protocol: 'RTMP',
      status: 'disabled',
      lastOnline: '2024-01-10 09:20:15',
      createTime: '2023-07-25 10:30:00',
      updateTime: '2024-01-10 09:20:15'
    }
  ]

  // 生成更多随机设备
  for (let i = 6; i <= 50; i++) {
    const deviceTypes = ['摄像头', '传感器', '网关', '报警器']
    const manufacturers = ['海康威视', '华为', '大华', '霍尼韦尔', '宇视', '科达']
    const protocols = ['GB28181', 'ONVIF', 'RTSP', 'RTMP']
    const statuses = ['online', 'offline', 'disabled', 'maintenance']
    
    const deviceType = Mock.Random.pick(deviceTypes)
    const typePrefixMap: Record<string, string> = {
      '摄像头': 'CAM',
      '传感器': 'SEN', 
      '网关': 'GW',
      '报警器': 'ALM'
    }
    const typePrefix = typePrefixMap[deviceType] || 'DEV'

    devices.push({
      id: i,
      serialNumber: `SN${String(i).padStart(12, '0')}`,
      name: `${deviceType}-${Mock.Random.cname()}`,
      code: `${typePrefix}-${String(i).padStart(3, '0')}`,
      deviceType,
      model: Mock.Random.string('upper', 5, 10) + '-' + Mock.Random.string('upper', 3, 5),
      manufacturer: Mock.Random.pick(manufacturers),
      gatewayId: `GW${String(Mock.Random.integer(1, 10)).padStart(3, '0')}`,
      imei: Mock.Random.string('mixed', 13),
      ip: Mock.Random.ip(),
      location: `${Mock.Random.pick(['办公楼', '仓库', '车间', '大门'])} ${Mock.Random.integer(1, 5)}层`,
      installationArea: Mock.Random.pick(['入口区域', '监控中心', '仓库A区', '办公区域', '生产区域']),
      installationTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      purchaseDate: Mock.Random.date('yyyy-MM-dd'),
      protocol: Mock.Random.pick(protocols),
      status: Mock.Random.pick(statuses),
      lastOnline: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
    })
  }

  return devices
}

let mockDevices = generateDevices()

// 设备操作日志
const generateDeviceLogs = () => [
  {
    id: 1,
    deviceId: 1,
    deviceName: '摄像头-办公区域A',
    operation: 'create',
    operatorId: 1,
    operatorName: '管理员',
    description: '创建设备',
    createTime: '2023-05-15 09:00:00'
  },
  {
    id: 2,
    deviceId: 1,
    deviceName: '摄像头-办公区域A',
    operation: 'update',
    operatorId: 1,
    operatorName: '管理员',
    description: '更新设备信息',
    createTime: '2023-06-01 10:30:00'
  },
  {
    id: 3,
    deviceId: 3,
    deviceName: '网关-生产车间C',
    operation: 'status_change',
    operatorId: 2,
    operatorName: '运维员',
    description: '设备状态变更为离线',
    createTime: '2024-01-15 13:45:10'
  }
]

let mockDeviceLogs = generateDeviceLogs()

// 获取设备列表
const getDeviceListMock: MockMethod = {
  url: '/api/device/list',
  method: 'get',
  response: ({ query }: { query: DeviceListParams }) => {
    console.log('Mock: 获取设备列表请求:', query)
    
    const { 
      page: pageParam = 1, 
      pageSize: pageSizeParam = 9, 
      searchKeyword = '', 
      deviceType = '', 
      status = '', 
      protocol = '',
      manufacturer = '',
      sortField = '',
      sortOrder = 'asc'
    } = query
    
    const page = typeof pageParam === 'string' ? parseInt(pageParam) : pageParam
    const pageSize = typeof pageSizeParam === 'string' ? parseInt(pageSizeParam) : pageSizeParam

    let filteredDevices = [...mockDevices]

    // 搜索过滤
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      filteredDevices = filteredDevices.filter(device => 
        device.name.toLowerCase().includes(keyword) ||
        device.serialNumber.toLowerCase().includes(keyword) ||
        device.code.toLowerCase().includes(keyword) ||
        device.imei?.toLowerCase().includes(keyword) ||
        device.ip?.includes(keyword) ||
        device.location.toLowerCase().includes(keyword)
      )
    }

    // 设备类型过滤
    if (deviceType) {
      filteredDevices = filteredDevices.filter(device => device.deviceType === deviceType)
    }

    // 状态过滤
    if (status) {
      filteredDevices = filteredDevices.filter(device => device.status === status)
    }

    // 协议过滤
    if (protocol) {
      filteredDevices = filteredDevices.filter(device => device.protocol === protocol)
    }

    // 厂商过滤
    if (manufacturer) {
      filteredDevices = filteredDevices.filter(device => device.manufacturer === manufacturer)
    }

    // 排序
    if (sortField) {
      filteredDevices.sort((a, b) => {
        const aVal = a[sortField as keyof Device]
        const bVal = b[sortField as keyof Device]
        
        // 处理undefined值
        if (aVal === undefined && bVal === undefined) return 0
        if (aVal === undefined) return 1
        if (bVal === undefined) return -1
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })
    }

    // 分页
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filteredDevices.slice(start, end)

    console.log('Mock: 分页参数:', { page, pageSize, start, end })
    console.log('Mock: 设备列表响应:', { total: filteredDevices.length, count: list.length })

    return {
      code: 200,
      message: '获取成功',
      data: {
        list,
        total: filteredDevices.length,
        page,
        pageSize
      }
    }
  }
}

// 获取设备详情
const getDeviceDetailMock: MockMethod = {
  url: '/api/device/detail/:id',
  method: 'get',
  response: ({ url }: { url: string }) => {
    const id = parseInt(url.split('/').pop() || '0')
    const device = mockDevices.find(d => d.id === id)
    
    if (device) {
      const deviceDetail = {
        ...device,
        relatedCameras: ['CAM-001', 'CAM-002'],
        maintenanceRecords: [
          {
            id: 1,
            type: '定期维护',
            description: '清洁镜头，检查连接线路',
            maintainer: '技术员张三',
            createTime: '2024-01-10 09:00:00'
          }
        ],
        specifications: {
          resolution: '1920x1080',
          frameRate: '25fps',
          nightVision: true,
          weatherproof: 'IP67'
        }
      }

      return {
        code: 200,
        message: '获取成功',
        data: deviceDetail
      }
    }

    return {
      code: 404,
      message: '设备不存在'
    }
  }
}

// 获取设备统计信息
const getDeviceStatsMock: MockMethod = {
  url: '/api/device/stats',
  method: 'get',
  response: () => {
    const total = mockDevices.length
    const online = mockDevices.filter(d => d.status === 'online').length
    const offline = mockDevices.filter(d => d.status === 'offline').length
    const disabled = mockDevices.filter(d => d.status === 'disabled').length
    const maintenance = mockDevices.filter(d => d.status === 'maintenance').length

    // 按类型统计
    const byType: { [key: string]: number } = {}
    mockDevices.forEach(device => {
      byType[device.deviceType] = (byType[device.deviceType] || 0) + 1
    })

    // 按厂商统计
    const byManufacturer: { [key: string]: number } = {}
    mockDevices.forEach(device => {
      byManufacturer[device.manufacturer] = (byManufacturer[device.manufacturer] || 0) + 1
    })

    // 按协议统计
    const byProtocol: { [key: string]: number } = {}
    mockDevices.forEach(device => {
      byProtocol[device.protocol] = (byProtocol[device.protocol] || 0) + 1
    })

    const stats: DeviceStatsResponse = {
      total,
      online,
      offline,
      disabled,
      maintenance,
      byType,
      byManufacturer,
      byProtocol
    }

    return {
      code: 200,
      message: '获取成功',
      data: stats
    }
  }
}

// 创建设备
const createDeviceMock: MockMethod = {
  url: '/api/device/create',
  method: 'post',
  response: ({ body }: { body: CreateDeviceParams }) => {
    console.log('创建设备请求:', body)

    const newDevice: Device = {
      id: Math.max(...mockDevices.map(d => d.id)) + 1,
      ...body,
      code: `DEV-${String(mockDevices.length + 1).padStart(3, '0')}`,
      status: body.status || 'offline',
      lastOnline: new Date().toISOString().replace('T', ' ').substring(0, 19),
      createTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }

    mockDevices.push(newDevice)

    // 添加操作日志
    mockDeviceLogs.unshift({
      id: mockDeviceLogs.length + 1,
      deviceId: newDevice.id,
      deviceName: newDevice.name,
      operation: 'create',
      operatorId: 1,
      operatorName: '管理员',
      description: '创建设备',
      createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    })

    console.log('设备创建成功:', newDevice)

    return {
      code: 200,
      message: '创建成功',
      data: newDevice
    }
  }
}

// 更新设备
const updateDeviceMock: MockMethod = {
  url: '/api/device/update',
  method: 'post',
  response: ({ body }: { body: UpdateDeviceParams }) => {
    console.log('更新设备请求:', body)

    const index = mockDevices.findIndex(d => d.id === body.id)
    if (index !== -1) {
      const oldDevice = mockDevices[index]
      mockDevices[index] = {
        ...oldDevice,
        ...body,
        updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      }

      // 添加操作日志
      mockDeviceLogs.unshift({
        id: mockDeviceLogs.length + 1,
        deviceId: body.id,
        deviceName: mockDevices[index].name,
        operation: 'update',
        operatorId: 1,
        operatorName: '管理员',
        description: '更新设备信息',
        createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      })

      console.log('设备更新成功:', mockDevices[index])

      return {
        code: 200,
        message: '更新成功',
        data: mockDevices[index]
      }
    }

    return {
      code: 404,
      message: '设备不存在'
    }
  }
}

// 删除设备
const deleteDeviceMock: MockMethod = {
  url: '/api/device/delete/:id',
  method: 'delete',
  response: ({ url }: { url: string }) => {
    const id = parseInt(url.split('/').pop() || '0')
    const index = mockDevices.findIndex(d => d.id === id)
    
    if (index !== -1) {
      const device = mockDevices[index]
      mockDevices.splice(index, 1)

      // 添加操作日志
      mockDeviceLogs.unshift({
        id: mockDeviceLogs.length + 1,
        deviceId: id,
        deviceName: device.name,
        operation: 'delete',
        operatorId: 1,
        operatorName: '管理员',
        description: '删除设备',
        createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      })

      console.log('设备删除成功:', device.name)

      return {
        code: 200,
        message: '删除成功',
        data: { success: true }
      }
    }

    return {
      code: 404,
      message: '设备不存在'
    }
  }
}

// 批量删除设备
const batchDeleteDevicesMock: MockMethod = {
  url: '/api/device/batch/delete',
  method: 'post',
  response: ({ body }: { body: { deviceIds: number[] } }) => {
    const { deviceIds } = body
    let success = 0
    let failed = 0

    deviceIds.forEach(id => {
      const index = mockDevices.findIndex(d => d.id === id)
      if (index !== -1) {
        const device = mockDevices[index]
        mockDevices.splice(index, 1)
        success++

        // 添加操作日志
        mockDeviceLogs.unshift({
          id: mockDeviceLogs.length + 1,
          deviceId: id,
          deviceName: device.name,
          operation: 'batch_delete',
          operatorId: 1,
          operatorName: '管理员',
          description: '批量删除设备',
          createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
        })
      } else {
        failed++
      }
    })

    return {
      code: 200,
      message: '批量删除完成',
      data: { success, failed }
    }
  }
}

// 批量导入设备
const importDevicesMock: MockMethod = {
  url: '/api/device/import',
  method: 'post',
  response: ({ body }: { body: { devices: ImportDeviceItem[] } }) => {
    console.log('批量导入设备请求:', body)

    const { devices } = body
    let success = 0
    let failed = 0
    let skipped = 0
    const errors: string[] = []

    devices.forEach((deviceData, index) => {
      try {
        // 检查是否已存在
        const existing = mockDevices.find(d => d.serialNumber === deviceData.serialNumber)
        if (existing) {
          skipped++
          errors.push(`第${index + 1}行：设备序列号已存在`)
          return
        }

        // 创建新设备
        const newDevice: Device = {
          id: Math.max(...mockDevices.map(d => d.id)) + 1,
          ...deviceData,
          code: `IMP-${String(mockDevices.length + 1).padStart(3, '0')}`,
          status: 'offline',
          lastOnline: new Date().toISOString().replace('T', ' ').substring(0, 19),
          createTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
          updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
        }

        mockDevices.push(newDevice)
        success++
      } catch (error) {
        failed++
        errors.push(`第${index + 1}行：导入失败 - ${error}`)
      }
    })

    return {
      code: 200,
      message: '导入完成',
      data: {
        total: devices.length,
        success,
        failed,
        skipped,
        errors
      }
    }
  }
}

// 获取设备类型选项
const getDeviceTypesMock: MockMethod = {
  url: '/api/device/types',
  method: 'get',
  response: () => {
    const types: DeviceTypeOption[] = [
      { value: '摄像头', label: '监控摄像头', icon: 'fa-video' },
      { value: '传感器', label: '传感器', icon: 'fa-thermometer-half' },
      { value: '网关', label: '网关设备', icon: 'fa-router' },
      { value: '报警器', label: '报警器', icon: 'fa-bell' }
    ]

    return {
      code: 200,
      message: '获取成功',
      data: types
    }
  }
}

// 获取厂商选项
const getManufacturersMock: MockMethod = {
  url: '/api/device/manufacturers',
  method: 'get',
  response: () => {
    const manufacturers: ManufacturerOption[] = [
      { value: '海康威视', label: '海康威视' },
      { value: '华为', label: '华为' },
      { value: '大华', label: '大华' },
      { value: '霍尼韦尔', label: '霍尼韦尔' },
      { value: '宇视', label: '宇视' },
      { value: '科达', label: '科达' }
    ]

    return {
      code: 200,
      message: '获取成功',
      data: manufacturers
    }
  }
}

// 获取协议选项
const getProtocolsMock: MockMethod = {
  url: '/api/device/protocols',
  method: 'get',
  response: () => {
    const protocols: ProtocolOption[] = [
      { value: 'GB28181', label: 'GB28181' },
      { value: 'ONVIF', label: 'ONVIF' },
      { value: 'RTSP', label: 'RTSP' },
      { value: 'RTMP', label: 'RTMP' }
    ]

    return {
      code: 200,
      message: '获取成功',
      data: protocols
    }
  }
}

// 获取设备操作日志
const getDeviceLogsMock: MockMethod = {
  url: '/api/device/logs',
  method: 'get',
  response: ({ query }: { query: any }) => {
    const { page = 1, pageSize = 10, deviceId, operation } = query
    
    let filteredLogs = [...mockDeviceLogs]

    if (deviceId) {
      filteredLogs = filteredLogs.filter(log => log.deviceId === parseInt(deviceId))
    }

    if (operation) {
      filteredLogs = filteredLogs.filter(log => log.operation === operation)
    }

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filteredLogs.slice(start, end)

    return {
      code: 200,
      message: '获取成功',
      data: {
        list,
        total: filteredLogs.length,
        page,
        pageSize
      }
    }
  }
}

export default [
  getDeviceListMock,
  getDeviceDetailMock,
  getDeviceStatsMock,
  createDeviceMock,
  updateDeviceMock,
  deleteDeviceMock,
  batchDeleteDevicesMock,
  importDevicesMock,
  getDeviceTypesMock,  
  getManufacturersMock,
  getProtocolsMock,
  getDeviceLogsMock
] as MockMethod[] 
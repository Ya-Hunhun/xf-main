import { MockMethod } from 'vite-plugin-mock';
import { AlarmItem, AlarmStatistics, AlarmTypeStats, AlarmQueryParams, AlarmListResponse } from '../../api/baojing/type';

// 模拟报警数据
const mockAlarmData: AlarmItem[] = [
  {
    id: '#AL-20250711-001',
    type: '人员闯入',
    location: '仓库区域B',
    ip: '192.168.1.102',
    time: '2025-01-15 14:28:45',
    status: '未处理'
  },
  {
    id: '#AL-20250711-002',
    type: '电流异常',
    location: '生产车间C',
    ip: '192.168.1.103',
    time: '2025-01-15 13:45:20',
    status: '处理中',
    handler: {
      name: '张工程师',
      avatar: 'https://picsum.photos/id/1001/40/40'
    },
    handleInfo: {
      handleTime: '2025-01-15 13:50:00',
      handleNote: '已确认电流异常，正在检查设备连接线路'
    }
  },
  {
    id: '#AL-20250711-003',
    type: '烟雾检测',
    location: '办公区域A',
    ip: '192.168.1.100',
    time: '2025-01-15 10:15:32',
    status: '已处理',
    handler: {
      name: '李安全员',
      avatar: 'https://picsum.photos/id/1002/40/40'
    },
    handleInfo: {
      handleTime: '2025-01-15 10:30:00',
      handleNote: '现场确认为消防演练测试，已恢复正常',
      handleResult: '测试完成，设备正常'
    }
  },
  {
    id: '#AL-20250711-004',
    type: '设备离线',
    location: '出入口D',
    ip: '192.168.1.104',
    time: '2025-01-15 09:30:15',
    status: '已处理',
    handler: {
      name: '王技术员',
      avatar: 'https://picsum.photos/id/1003/40/40'
    },
    handleInfo: {
      handleTime: '2025-01-15 09:35:00',
      handleNote: '设备已重新连接并恢复正常',
      handleResult: '设备恢复在线状态'
    }
  },
  {
    id: '#AL-20250711-005',
    type: '温湿度异常',
    location: '仓库区域B',
    ip: '192.168.1.105',
    time: '2025-01-15 08:12:45',
    status: '处理中',
    handler: {
      name: '赵工程师',
      avatar: 'https://picsum.photos/id/1004/40/40'
    },
    handleInfo: {
      handleTime: '2025-01-15 08:20:00',
      handleNote: '已安排维修人员检查通风设备'
    }
  },
  {
    id: '#AL-20250711-006',
    type: '人员闯入',
    location: '机房区域',
    ip: '192.168.1.106',
    time: '2025-01-15 07:15:30',
    status: '已处理',
    handler: {
      name: '李安全员',
      avatar: 'https://picsum.photos/id/1002/40/40'
    },
    handleInfo: {
      handleTime: '2025-01-15 07:20:00',
      handleNote: '确认为维护人员正常进入，已核实身份',
      handleResult: '正常维护，无安全问题'
    }
  },
  {
    id: '#AL-20250711-007',
    type: '电流异常',
    location: '生产车间A',
    ip: '192.168.1.107',
    time: '2025-01-15 06:30:15',
    status: '未处理'
  },
  {
    id: '#AL-20250711-008',
    type: '烟雾检测',
    location: '仓库区域A',
    ip: '192.168.1.108',
    time: '2025-01-15 05:45:20',
    status: '处理中',
    handler: {
      name: '张工程师',
      avatar: 'https://picsum.photos/id/1001/40/40'
    },
    handleInfo: {
      handleTime: '2025-01-15 05:50:00',
      handleNote: '正在现场检查烟雾探测器状态'
    }
  }
];

// 报警类型列表
const alarmTypes = ['人员闯入', '电流异常', '烟雾检测', '设备离线', '温湿度异常'];

// 处理人员列表
const handlers = [
  { name: '张工程师', avatar: 'https://picsum.photos/id/1001/40/40' },
  { name: '李安全员', avatar: 'https://picsum.photos/id/1002/40/40' },
  { name: '王技术员', avatar: 'https://picsum.photos/id/1003/40/40' },
  { name: '赵工程师', avatar: 'https://picsum.photos/id/1004/40/40' },
  { name: '当前用户', avatar: 'https://picsum.photos/id/1000/40/40' }
];

// 筛选现在在前端进行，这里不再需要筛选函数

export default [
  // 获取报警列表
  {
    url: '/api/alarm/list',
    method: 'get',
    response: ({ query }: { query: AlarmQueryParams }) => {
      const page = Number(query.page) || 1;
      const pageSize = Number(query.pageSize) || 10;
      
      // 简单返回所有数据，筛选在前端进行
      const total = mockAlarmData.length;
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const data = mockAlarmData.slice(startIndex, endIndex);

      const response: AlarmListResponse = {
        data,
        total,
        page,
        pageSize
      };

      return {
        code: 200,
        message: 'success',
        data: response
      };
    }
  },

  // 获取报警统计数据
  {
    url: '/api/alarm/statistics',
    method: 'get',
    response: () => {
      const statistics: AlarmStatistics = {
        totalToday: mockAlarmData.length,
        unhandled: mockAlarmData.filter(item => item.status === '未处理').length,
        processing: mockAlarmData.filter(item => item.status === '处理中').length,
        handled: mockAlarmData.filter(item => item.status === '已处理').length
      };

      return {
        code: 200,
        message: 'success',
        data: statistics
      };
    }
  },

  // 获取报警类型分布统计
  {
    url: '/api/alarm/type-stats',
    method: 'get',
    response: () => {
      const typeStats: AlarmTypeStats[] = [];
      const total = mockAlarmData.length;

      alarmTypes.forEach(type => {
        const count = mockAlarmData.filter(item => item.type === type).length;
        const percentage = Math.round((count / total) * 100);
        typeStats.push({ type, count, percentage });
      });

      return {
        code: 200,
        message: 'success',
        data: typeStats
      };
    }
  },

  // 获取单个报警详情
  {
    url: '/api/alarm/detail/:id',
    method: 'get',
    response: ({ query }: { query: { id: string } }) => {
      const alarm = mockAlarmData.find(item => item.id === query.id);
      
      if (!alarm) {
        return {
          code: 404,
          message: '报警信息不存在',
          data: null
        };
      }

      return {
        code: 200,
        message: 'success',
        data: alarm
      };
    }
  },

  // 处理报警
  {
    url: '/api/alarm/handle',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const { id, action, handleNote, handleResult } = body;
      const alarm = mockAlarmData.find(item => item.id === id);
      
      if (!alarm) {
        return {
          code: 404,
          message: '报警信息不存在',
          data: null
        };
      }

      const now = new Date().toLocaleString('zh-CN');

      if (action === 'handle') {
        // 开始处理
        alarm.status = '处理中';
        alarm.handler = {
          name: '当前用户',
          avatar: 'https://picsum.photos/id/1000/40/40'
        };
        alarm.handleInfo = {
          handleTime: now,
          handleNote
        };
      } else if (action === 'follow') {
        // 跟进处理
        if (alarm.handleInfo) {
          alarm.handleInfo.handleNote += `\n[${now}] ${handleNote}`;
        } else {
          alarm.handleInfo = {
            handleTime: now,
            handleNote
          };
        }
      } else if (action === 'complete') {
        // 完成处理
        alarm.status = '已处理';
        if (alarm.handleInfo) {
          alarm.handleInfo.handleResult = handleResult || handleNote;
        }
      }

      return {
        code: 200,
        message: '操作成功',
        data: alarm
      };
    }
  },

  // 批量操作报警
  {
    url: '/api/alarm/batch',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const { ids, action, handleNote: _handleNote } = body;
      
      ids.forEach((id: string) => {
        const alarmIndex = mockAlarmData.findIndex(item => item.id === id);
        if (alarmIndex !== -1) {
          if (action === 'handle') {
            mockAlarmData[alarmIndex].status = '处理中';
            mockAlarmData[alarmIndex].handler = {
              name: '当前用户',
              avatar: 'https://picsum.photos/id/1000/40/40'
            };
          } else if (action === 'ignore') {
            mockAlarmData[alarmIndex].status = '已忽略';
          } else if (action === 'delete') {
            mockAlarmData.splice(alarmIndex, 1);
          }
        }
      });

      return {
        code: 200,
        message: `批量${action === 'handle' ? '处理' : action === 'ignore' ? '忽略' : '删除'}成功`,
        data: { success: true, message: '操作成功' }
      };
    }
  },

  // 删除报警
  {
    url: '/api/alarm/delete/:id',
    method: 'delete',
    response: ({ query }: { query: { id: string } }) => {
      const index = mockAlarmData.findIndex(item => item.id === query.id);
      
      if (index === -1) {
        return {
          code: 404,
          message: '报警信息不存在',
          data: null
        };
      }

      mockAlarmData.splice(index, 1);

      return {
        code: 200,
        message: '删除成功',
        data: { success: true, message: '删除成功' }
      };
    }
  },

  // 获取处理人员列表
  {
    url: '/api/alarm/handlers',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: handlers
      };
    }
  }
] as MockMethod[];

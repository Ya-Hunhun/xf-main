import request from '../../utils/request'
//暂未实现该接口
export const getRouters = (role?: string) => {
    return request({
      url: '/api/getRouters',
      method: 'get',
      params: {
        role: role
      }
    })
  }
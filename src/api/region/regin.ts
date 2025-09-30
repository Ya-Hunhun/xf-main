import request from '../../utils/request'
import type { region , regionParam} from './type'

// 用户登录接口
export function getRegion(params: regionParam): Promise<region[]> {
  return request({
    url: 'sip-route/sip/camera-group/getByName',
    method: 'get',
    params
  })
}

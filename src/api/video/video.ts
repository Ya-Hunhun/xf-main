import request from "../../utils/request";

export const inviteBySn = (sn: string) => {
  console.log('🎥 调用 inviteBySn API, sn:', sn);
  return request({
    url: `/sip-route/video/inviteBySn?sn=${sn}`,
    method: "get",
  });
};

export function byeBySn(sn: string) {
    return request({
        url: `/sip-route/video/byeBySn?sn=${sn}`,
        method: 'get'
    })
}

import request from "../../utils/request";
import type{
temperatureData,humidityData,currentData,
getDevicesParams
} from './type'
//#region week


//获取当天的设备数据
export function getDayData(params: {id: number}):Promise<any> {
    return request({
        url: 'sip-route/sip/camera-group/getTodayDataById',
        method: 'get',
        params
    })
}

//获取一周的设备数据
export function getWeekData(params: {id: number}):Promise<any> {
    return request({
        url: 'sip-route/sip/camera-group/getWeekDataById',
        method: 'get',
        params
    })
}

//获取上月的设备数据
export function getMonthData(params: {id: number}):Promise<any> {
    return request({
        url: 'sip-route/sip/camera-group/getMonthDataById',
        method: 'get',
        params
    })
}


export function getDevices(params: getDevicesParams): Promise<any> {
    return request({
        url: "sip-route/sip/devices/list",
        method: "get",
        params,
    });
}

// export function getWeektemp():Promise<temperatureData> {
//     return request({
//         url: '/api/env/weektemp',
//         method: 'get'
//     })
// }

// export function getWeekhum():Promise<humidityData>{
//     return request({
//         url: '/api/env/weekhum',
//         method: 'get'
//     })
// }

// export function getWeekcur():Promise<currentData> {
//     return request({
//         url: '/api/env/weekcur',
//         method: 'get'
//     })
// }

//#endregion

//#region month
export function getMonthtemp():Promise<temperatureData> {
    return request({
        url: '/api/env/monthtemp',
        method: 'get'
    })
}




export function getMonthhum():Promise<humidityData>{
    return request({
        url: '/api/env/monthhum',
        method: 'get'
    })
}



export function getMonthcur():Promise<currentData> {
    return request({
        url: '/api/env/monthcur',
        method: 'get'
    })
}

//#endregion

//#region today

export function getTodaytemp():Promise<temperatureData> {
    return request({
        url: '/api/env/todaytemp',
        method: 'get'
    })
}

export function getTodayhum():Promise<humidityData>{
    return request({
        url: '/api/env/todayhum',
        method: 'get'
    })
}

export function getTodaycur():Promise<currentData> {
    return request({
        url: '/api/env/todaycur',
        method: 'get'
    })
}

// 获取今日图表初始数据（包含最近12小时的数据）
export function getTodayChartData():Promise<{
    temperature: number[],
    humidity: number[],
    current: number[],
    labels: string[]
}> {
    return request({
        url: '/api/env/todaychart',
        method: 'get'
    })
}

//#endregion

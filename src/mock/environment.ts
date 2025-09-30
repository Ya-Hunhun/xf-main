import type {MockMethod} from 'vite-plugin-mock'
// import Mock from 'mockjs'

//#region  week

const Weektemp: MockMethod = {
    url: '/api/env/weektemp',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 25,
                average: 24,
                min: 7,
                max: 34,
                state: '正常'
            }
        }

    }
}

const Weekhum: MockMethod = {
    url: '/api/env/weekhum',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 48,
                average: 52,
                min: 42,
                max: 56,
                state: '正常'
            }
        }
    }
}

const Weekcur: MockMethod = {
    url: '/api/env/weekcur',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 18.7,
                average: 15.2,
                min: 12.5,
                max: 19.8,
                state: '偏高'
            }
        }
    }
}


//#endregion

//#region month

const Monthtemp: MockMethod = {
    url: '/api/env/monthtemp',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 24.5,
                average: 23.8,
                min: 22.1,
                max: 26.8,
                state: '正常'
            }
        }
    }
}

const Monthhum: MockMethod = {
    url: '/api/env/monthhum',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 46,
                average: 50,
                min: 41,
                max: 57,
                state: '偏高'
            }
        }
    }
}

const Monthcur: MockMethod = {
    url: '/api/env/monthcur',
    method: 'get',
    response: () => {
        return{
            code:200,
            message: '获取成功',
            data: {
                current: 18.5,
                average: 16.7,
                min:13.8,
                max: 20,
                state: '偏高'
            }
        }
    }
}

//#endregion

//#region today

const Todaytemp: MockMethod = {
    url: '/api/env/todaytemp',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 25.2,
                average: 24.8,
                min: 22.5,
                max: 27.1,
                state: '正常'
            }
        }
    }
}

const Todayhum: MockMethod = {
    url: '/api/env/todayhum',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 52,
                average: 51,
                min: 45,
                max: 58,
                state: '正常'
            }
        }
    }
}

const Todaycur: MockMethod = {
    url: '/api/env/todaycur',
    method: 'get',
    response: () => {
        return {
            code: 200,
            message: '获取成功',
            data: {
                current: 17.2,
                average: 16.8,
                min: 14.5,
                max: 19.3,
                state: '正常'
            }
        }
    }
}

// 今日图表初始数据（包含最近12个小时的数据）
const TodayChart: MockMethod = {
    url: '/api/env/todaychart',
    method: 'get',
    response: () => {
        // 生成最近12个小时的模拟数据
                  const generateHourlyData = (base: number, variance: number) => {
              const data = []
              // const now = new Date()
              
              // 生成从12小时前到现在的每小时数据
            for (let i = 11; i >= 0; i--) {
                const hourValue = base + (Math.random() - 0.5) * variance
                data.push(+hourValue.toFixed(1))
            }
            return data
        }
        
        // 生成对应的时间标签
        const generateTimeLabels = () => {
            const labels = []
            
            for (let i = 11; i >= 0; i--) {
                const time = new Date(Date.now() - i * 60 * 60 * 1000)
                labels.push(time.toLocaleTimeString('zh-CN', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                }))
            }
            return labels
        }
        
        return {
            code: 200,
            message: '获取成功',
            data: {
                temperature: generateHourlyData(25, 6),
                humidity: generateHourlyData(50, 20),
                current: generateHourlyData(17, 8),
                labels: generateTimeLabels()
            }
        }
    }
}

//#endregion

export default [Weektemp,Weekhum,Weekcur,Monthtemp,Monthhum,Monthcur,Todaytemp,Todayhum,Todaycur,TodayChart] as MockMethod[]
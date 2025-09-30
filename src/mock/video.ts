import type { MockMethod } from 'vite-plugin-mock'

const mockData = [
    {
        httpUrl: 'http://localhost:3000/live?port=3580&app=live&stream=d81862ab216e8afa853378064ee124b5',
        url: 'rtmp://119.45.133.151:3580/live/d81862ab216e8afa853378064ee124b5'
    },
    {
        httpUrl: 'http://localhost:3000/live?port=3580&app=live&stream=0a9b1d9bbf8e8ad5c3f31d81accad156',
        url: 'rtmp://119.45.133.151:3580/live/0a9b1d9bbf8e8ad5c3f31d81accad156'
    }
]
    
const byeBySnMockData = [
    {data: "Bye request sent successfully for camera: 34020000001320000075"},
    {data: "Bye request sent successfully for camera: 34020000001320000076"},
]
const videoMock: MockMethod = {
    url: '/api/video/inviteBySn',
    method: 'get',
    response: () => {
        // 随机选择两份数据中的一份 (0 或 1)
        const randomIndex = Math.floor(Math.random() * mockData.length)
        const selectedData = mockData[randomIndex]
        
        console.log(` Mock视频数据: 随机选择索引 ${randomIndex}`)
        console.log(`   - HTTP URL: ${selectedData.httpUrl}`)
        console.log(`   - RTMP URL: ${selectedData.url}`)
        
        return {
            code: 200,
            message: '获取成功',
            data: {
                httpUrl: selectedData.httpUrl,
                url: selectedData.url
            }
        }
    }
}

const byeBySnMock: MockMethod = {
    url: '/api/video/byeBySn',
    method: 'get',
    response: () => {
        const randomIndex = Math.floor(Math.random() * byeBySnMockData.length)
        const selectedData = byeBySnMockData[randomIndex]

        console.log(` Mock视频数据: 随机选择索引 ${randomIndex}`)
        console.log(`   - HTTP URL: ${selectedData.data}`)
        
        return {
            code: 200,
            message: '获取成功',
            data: {
                data: selectedData.data
            }
        }
    }
}

export default [videoMock, byeBySnMock] as MockMethod[]
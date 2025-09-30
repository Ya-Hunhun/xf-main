export type temperatureData = {
    current: number,
    average: number,
    min: number,
    max: number,
    state: string
}

export type humidityData = {
    current: number,
    average: number,
    min: number,
    max: number,
    state: string
}

export type currentData = {
    current: number,
    average: number,
    min: number,
    max: number,
    state: string
}

export type getDevicesParams = {
    pageNum:number,
    pageSize:number,
    groupId:number
}


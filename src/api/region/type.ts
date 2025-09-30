//#region 区域结构
export interface region {
    id: number;
    groupName:string;
    areaCode:string;
    type:string;
    longitude:string;
    latitude:string;
    address:string;
    groupDescription:string;
    parentGroupId?:number;
    createTime:string;
    updateTime:string;
    children?:region[];
}

export interface regionParam{
    cameraGroupName:string;
}
//#region 登录
export interface LoginParams {
    username: string;
    password: string;
}
//登出
export interface LogoutParams {
    username: string;
}

//获取token请求字段
export interface TokenParams {
    tempToken: string;
    userId: string;
    username: string;
    tenantId: string;
}

//创建租户请求字段
export interface TenantParams {
    name: string;
    tempToken: string;
    userId: string;
    username: string;
}

//删除租户请求字段
export interface delTenantParams {
    tempToken: string;
    userId: string;
    username: string;
    tenantId: string;
}


// token接口成功返回的 data 字段的类型
export interface TokenResponse {
    token:string
}


//注册请求字段
export interface RegisterParams {
    username:string;
    password:string;
    email:string;
    emailCode:string;
    phoneNumber:string;
    confirmPassword?:string;
}
//注册响应字段
export interface RegisterData {
    
}


// 登录接口成功返回的 data 字段的类型
export interface LoginSuccessData {
    tempToken: string;
    userId:string;
    refreshToken?: string;
    username:string
    tenantInfoList:TenantInfo[]
}

//租户信息
export interface TenantInfo {
    id: string;
    tenantId: string;
    tenantName: LoginSuccessData;
    role:string;
    status:string;
    createdAt:string;
}

//登录响应
export interface LoginResponse {
    code: number;
    msg: string;
    data: LoginSuccessData;
}


//#endregion
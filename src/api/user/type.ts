export interface UserInfo {
    id: string;
    username: string;
    email: string;
    avatar: string;
    phone:string;
    role: string;
    status: string;
    createTime?: string;
    code?:number;
}

export interface UpdateUserInfoParams {
    username: string;
    email: string;
    phone: string;
}

export interface UpdateUserPasswordParams {
    id: string;
    oldPassword: string;
    newPassword: string;
}

// 用户管理相关类型定义
export interface UserListItem {
    id: number;
    userId:string;
    groupId:string;
    username: string;
    email: string;
    phone:string;
    url:string;
    role: 'superadmin' | 'admin';
    status: 'active' | 'locked' | 'pending';
    updateTime: string;
    createTime?: string;
}

export interface UserListParams {
    page: number;
    pageSize: number;
    searchTerm?: string;
    role?: string;
    status?: string;
}

// export interface UserListResponse {
//     data: UserListItem[];
// }

export interface CreateUserParams {
    name: string;
    email: string;
    password: string;
    role: string;
    enabled: boolean;
}

export interface UpdateUserParams {
    id: number;
    name: string;
    email: string;
    role: string;
    enabled: boolean;
}

export interface UserStatsResponse {
    total: number;
    active: number;
    online: number;
    pending: number;
}

export interface UserActivity {
    id: number;
    type: 'user_add' | 'user_lock' | 'user_login' | 'user_edit' | 'user_delete';
    description: string;
    time: string;
}

export interface UserActivitiesResponse {
    list: UserActivity[];
    total: number;
}

export interface UserChange {
    total: number;
    active: number;
    online: number;
    pending: number;
}

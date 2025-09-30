export interface statistics {
    id: string;
    label: string;
    value: string;
    change: string;
}

// 饼图数据接口
export interface PieChartData {
    label: string;
    value: number;
    color: string;
}

// 柱状图数据接口
export interface BarChartData {
    labels: string[];
    online: number[];
    offline: number[];
}

// 设备统计接口
export interface DeviceStats {
    online: number;
    offline: number;
}
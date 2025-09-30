// src/types/amap-global.d.ts
declare interface Window {
  // 声明 window 上有 AMap 对象，解决“找不到 AMap”问题
  AMap: typeof import('amap-js-api');
}

// 补充 Bounds 类型（若类型包仍未识别）
declare namespace AMap {
  class Bounds {
    constructor(southWest: [number, number], northEast: [number, number]);
    contains(lnglat: [number, number]): boolean;
    clamp(lnglat: [number, number]): [number, number];
  }

  class Geocoder {
    /**
     * 构造函数
     * @param options 配置项
     */
    constructor(options?: {
      radius?: number; // 逆编码时的搜索半径
      extensions?: 'base' | 'all'; // 返回信息级别，'all' 包含详细地址
      city?: string; // 地理编码时的城市限制
    });

    /**
     * 逆地理编码（经纬度转地址）
     * @param lnglat 经纬度 [lng, lat]
     * @param callback 回调函数
     */
    getAddress(
      lnglat: [number, number],
      callback: (status: 'complete' | 'error', result: {
        regeocode?: {
          formattedAddress: string; // 格式化地址
          addressComponent: { // 地址详情
            province: string;
            city: string;
            district: string;
            township: string;
            street: string;
            streetNumber: string;
          }
        };
        info?: string; // 错误信息
      }) => void
    ): void;

    /**
     * 地理编码（地址转经纬度）
     * @param address 地址字符串
     * @param callback 回调函数
     */
    getLocation(
      address: string,
      callback: (status: 'complete' | 'error', result: {
        geocodes?: Array<{
          location: LngLat; // 经纬度对象
          formattedAddress: string;
        }>;
        info?: string; // 错误信息
      }) => void
    ): void;
  }

// 补充 LngLat 类型（Geocoder 需要依赖）
  class LngLat {
    constructor(lng: number, lat: number);
    getLng(): number;
    getLat(): number;
  }
}
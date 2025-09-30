import { getCameraList } from "@/api/cameratree/cameratree";
import { getDeviceArea, getDeviceList } from "@/api/device/device";
import { defineStore } from "pinia";

type AreaItem = {
  Id: number;
  address:string;
  cameraId:number;
  isAlam?:boolean;
  devices: string[];
  areaAllCamera:number[]
};

type EnvData = {
  temperature: number;
  humidity: number;
  current: number;
};

type cameraEnvData = {
  id:number
  Data: EnvData[]
}

type cameraTtem = {
  id:number;
  name:string;
  devices:string[]
}
type device = {
  id: number
  serialNumber: string 
  gatewayId: string
  manufacturer:string
  imei: string
  type: string
  model: string
  bindGroupId: number
  bindCameraId: number
  installationTime: string
  procurementTime: string
  groupName: string
  address: string
  status: string
}

export const useEnvStore = defineStore("environment", {
  state: () => ({
    globalSearch:'' as string,
    cameraData: [] as cameraEnvData[],
    areas: [] as AreaItem[],
    cameras: [] as cameraTtem[],
    devices: [] as device[],
    // areaAllCamera:[] as number[],
    newEnvData: {} as EnvData,
    newAlarm:{} as any
  }), 
  getters: {
    // 通过 cameraId 找 AreaItem.Id
    getAreaIdByCameraId: (state) => {
      return (cameraId: number): number | undefined => {
        const area = state.areas.find(a => a.cameraId === cameraId)
        return area?.Id 
      }
    },
  },
  actions: {
    //获取区域
    async getArea() {
      const res = await getDeviceArea();

      const collectCameras = (area: any): any[] => {
        let cameras: any[] = []
        if (Array.isArray(area.cameras)) {
          cameras.push(...area.cameras)  // 当前区域的所有摄像头
        }
        if (Array.isArray(area.children)) {
          for (const child of area.children) {
            cameras.push(...collectCameras(child)) // 子区域的摄像头
          }
        }
        return cameras
      }

      const addArea = (areas: any[]) => {
        areas.map((area) => {
          
          const allCameras = collectCameras(area)

          const exists = this.areas.some((a) => a.Id === area.id);
          if (!exists) {
            this.areas.push({
              Id: area.id,
              address: area.groupName,
              cameraId: area.cameras?.[0]?.id ?? null,
              devices: [],
              areaAllCamera:allCameras.map(c => c.id)
            });
          }
          if (area.children !== null) {
            addArea(area.children);
          }
        });
      };
      if (Array.isArray(res)) {
        addArea(res);
      }
    },

    //获取区域摄像头
    async getCamera() {
      const res = await getCameraList({ pageNum: 1, pageSize: 100 });
      res.records.map((camera: { id: number; cameraName: any; }) => {
        const exists = this.cameras.some((c: { id: number }) => c.id === camera.id);
        if (!exists) {
          this.cameras.push({
            id: camera.id,
            name: camera.cameraName,
            devices: [],
          });
        }
      });
    },

    //添加设备
    async addDevices() {
      const count = (await getDeviceList({ pageNum: 1, pageSize: 1 })).total;
      const allDevice = await getDeviceList({ pageNum: 1, pageSize: count });

      this.devices = allDevice.records
      allDevice.records.map((device) => {
        //区域绑定设备
        this.areas.forEach((area) => {
          const exists = area.devices.some((d) => d === device.serialNumber);
          if (area.Id === device.bindGroupId && !exists) {
            area.devices.push(device.serialNumber);
            return;
          }
        });

        //摄像头绑定设备
        this.cameras.forEach((camera)=>{
          const exists = camera.devices.some((d) => d === device.serialNumber);
          if(camera.id === device.bindCameraId && !exists){
            camera.devices.push(device.serialNumber);
            return;
          }
        })
      });

    },


  },
});

// 摄像头初始传感器数据Mock
export const initialCameraSensorData = [
  {
    sn: 'CAM001',
    temperature: '25.3°C',
    humidity: '62.5%',
    voltage: '12.1',
    current: '1.45'
  },
  {
    sn: 'CAM002',
    temperature: '24.8°C',
    humidity: '58.2%',
    voltage: '12.0',
    current: '1.52'
  },
  {
    sn: 'CAM003',
    temperature: '26.1°C',
    humidity: '65.8%',
    voltage: '11.9',
    current: '1.38'
  },
  {
    sn: 'CAM004',
    temperature: '25.7°C',
    humidity: '61.3%',
    voltage: '12.2',
    current: '1.41'
  },
  {
    sn: 'CAM005',
    temperature: '24.5°C',
    humidity: '59.7%',
    voltage: '12.0',
    current: '1.48'
  },
  {
    sn: 'CAM006',
    temperature: '25.9°C',
    humidity: '63.4%',
    voltage: '12.1',
    current: '1.43'
  },
  {
    sn: 'CAM007',
    temperature: '25.2°C',
    humidity: '60.1%',
    voltage: '11.8',
    current: '1.55'
  },
  {
    sn: 'CAM008',
    temperature: '26.3°C',
    humidity: '64.7%',
    voltage: '12.3',
    current: '1.39'
  },
  {
    sn: 'CAM009',
    temperature: '24.9°C',
    humidity: '57.8%',
    voltage: '12.0',
    current: '1.46'
  },
  {
    sn: 'CAM010',
    temperature: '25.6°C',
    humidity: '62.9%',
    voltage: '12.1',
    current: '1.42'
  },
  {
    sn: 'CAM011',
    temperature: '25.4°C',
    humidity: '61.6%',
    voltage: '11.9',
    current: '1.50'
  },
  {
    sn: 'CAM012',
    temperature: '26.0°C',
    humidity: '63.2%',
    voltage: '12.2',
    current: '1.44'
  },
  {
    sn: 'CAM013',
    temperature: '24.7°C',
    humidity: '58.9%',
    voltage: '12.0',
    current: '1.47'
  },
  {
    sn: 'CAM014',
    temperature: '25.8°C',
    humidity: '64.1%',
    voltage: '12.1',
    current: '1.40'
  },
  {
    sn: 'CAM015',
    temperature: '25.1°C',
    humidity: '60.5%',
    voltage: '11.8',
    current: '1.53'
  },
  {
    sn: 'CAM016',
    temperature: '26.2°C',
    humidity: '65.3%',
    voltage: '12.3',
    current: '1.37'
  }
];

// 根据SN获取初始传感器数据
export function getInitialSensorData(sn: string) {
  return initialCameraSensorData.find(data => data.sn === sn) || {
    sn,
    temperature: '25.0°C',
    humidity: '60.0%',
    voltage: '12.0',
    current: '1.50'
  };
} 
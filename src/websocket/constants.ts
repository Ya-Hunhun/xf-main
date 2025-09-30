export const WS_URL = 'ws://119.45.133.151:9999/sip-ws-route/ws';
export const RECONNECT_INTERVAL_MS = 3000;
export const HEARTBEAT_INTERVAL_MS = 10000; // 心跳间隔
export const HEARTBEAT_PAYLOAD = JSON.stringify({ type: 'ping' });

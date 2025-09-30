import { useUserStore } from '@/store/user';
import { WS_URL, RECONNECT_INTERVAL_MS, HEARTBEAT_INTERVAL_MS, HEARTBEAT_PAYLOAD } from './constants';
import { WSMessage, WSState, EventHandler } from './types';

const useUser = useUserStore()

type EventMap = {
  open: EventHandler[];
  close: EventHandler[];
  error: EventHandler[];
  message: EventHandler[];
  reconnect: EventHandler[]; // 可选：重连事件
};

export class WSClient {
  private url: string;
  private ws: WebSocket | null = null;
  private state: WSState = 'CLOSED';
  private reconnectTimer: number | null = null;
  private shouldReconnect = true;
  private events: EventMap = { open: [], close: [], error: [], message: [], reconnect: [] };
  private heartbeatTimer: number | null = null;
  private reconnectAttempts = 0;
  // private maxReconnectAttempts = Infinity; 

  constructor(url: string = WS_URL) {
    this.url = url + `?token=Bearer%20${useUser.token}`;
  }

  connect() {
    if (this.ws && (this.state === 'CONNECTING' || this.state === 'OPEN')) return;
    this.cleanupSocket();

    this.state = 'CONNECTING';
    this.ws = new WebSocket(this.url);

    this.ws.onopen = (ev) => {
      this.state = 'OPEN';
      this.reconnectAttempts = 0;
      this.emit('open', ev);
      this.startHeartbeat();
    };

    this.ws.onmessage = (ev) => {
      // 根据服务器协议可以在此处做解析
      let data: WSMessage = ev.data;
      try {
        data = JSON.parse(ev.data);
      } catch {
        // 非 JSON 数据则原样传出
      }
      this.emit('message', data);
    };

    this.ws.onclose = (ev) => {
      this.state = 'CLOSED';
      this.emit('close', ev);
      this.stopHeartbeat();
      if (this.shouldReconnect) {
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = (ev) => {
      this.emit('error', ev);
      // 发生错误时浏览器可能会随即触发 onclose
    };
  }

  disconnect(code?: number, reason?: string) {
    this.shouldReconnect = false;
    this.stopReconnectTimer();
    this.stopHeartbeat();
    if (this.ws) {
      try {
        this.state = 'CLOSING';
        this.ws.close(code, reason);
      } catch {
        // ignore
      }
    }
  }

  send(payload: string | ArrayBufferLike | Blob | ArrayBufferView) {
    if (this.ws && this.state === 'OPEN') {
      this.ws.send(payload);
      return true;
    }
    return false;
  }

  isOpen() {
    return this.state === 'OPEN';
  }

  // 事件订阅
  on(event: keyof EventMap, handler: EventHandler) {
    this.events[event].push(handler);
  }

  off(event: keyof EventMap, handler?: EventHandler) {
    if (!handler) {
      this.events[event] = [];
      return;
    }
    this.events[event] = this.events[event].filter(h => h !== handler);
  }

  private emit(event: keyof EventMap, payload?: any) {
    for (const h of this.events[event]) {
      try { h(payload); } catch (e) { console.error('WS handler error', e); }
    }
  }

  // 重连逻辑
  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectAttempts++;
    this.emit('reconnect', this.reconnectAttempts);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.shouldReconnect) return;
      this.connect();
    }, RECONNECT_INTERVAL_MS);
  }

  private stopReconnectTimer() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    if (!HEARTBEAT_INTERVAL_MS) return;
    this.heartbeatTimer = window.setInterval(() => {
      if (this.ws && this.state === 'OPEN') {
        try {
          this.ws.send(HEARTBEAT_PAYLOAD);
        } catch (e) {
          // ignore
        }
      }
    }, HEARTBEAT_INTERVAL_MS) as unknown as number;
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private cleanupSocket() {
    this.stopReconnectTimer();
    this.stopHeartbeat();
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onclose = null;
        this.ws.onerror = null;
      } catch {}
      this.ws = null;
    }
  }
}

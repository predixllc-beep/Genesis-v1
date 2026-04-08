export class SocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private listeners: Record<string, ((payload: any) => void)[]> = {};
  private activeSubscriptions: Map<string, number> = new Map();

  constructor(url: string) {
    this.url = url;
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) return;
    
    this.ws = new WebSocket(this.url);
    
    this.ws.onopen = () => {
      console.log('Connected to WS');
      // Resubscribe to active channels on reconnect
      this.activeSubscriptions.forEach((count, channel) => {
        if (count > 0) {
          this.ws?.send(JSON.stringify({ type: 'SUBSCRIBE', channel }));
        }
      });
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type && this.listeners[data.type]) {
          this.listeners[data.type].forEach(cb => cb(data.payload));
        }
      } catch (err) {
        console.error('Failed to parse WS message', err);
      }
    };

    this.ws.onclose = () => {
      console.log('Disconnected from WS, attempting reconnect...');
      setTimeout(() => this.connect(), 3000);
    };
  }

  subscribe(channel: string) {
    const count = this.activeSubscriptions.get(channel) || 0;
    this.activeSubscriptions.set(channel, count + 1);
    
    if (count === 0 && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'SUBSCRIBE', channel }));
    }
  }

  unsubscribe(channel: string) {
    const count = this.activeSubscriptions.get(channel) || 0;
    if (count <= 1) {
      this.activeSubscriptions.delete(channel);
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'UNSUBSCRIBE', channel }));
      }
    } else {
      this.activeSubscriptions.set(channel, count - 1);
    }
  }

  on(event: string, callback: (payload: any) => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: (payload: any) => void) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  disconnect() {
    if (this.ws) {
      this.ws.onclose = null; // Prevent auto-reconnect
      this.ws.close();
      this.ws = null;
    }
  }
}

export const socketClient = new SocketClient(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001');

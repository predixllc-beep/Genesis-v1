type EventCallback = (payload: any) => void;

class SimpleEventBus {
  private listeners: Record<string, EventCallback[]> = {};

  emit(event: string, payload?: any) {
    if (!this.listeners[event]) return;
    for (const listener of this.listeners[event]) {
      try {
        listener(payload);
      } catch (err) {
        console.error(`Error in event listener for ${event}:`, err);
      }
    }
  }

  on(event: string, callback: EventCallback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: EventCallback) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }
}

export const eventBus = new SimpleEventBus();

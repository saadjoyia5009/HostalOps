// PATTERN: Observer | CATEGORY: Behavioral | ROLE: Decoupled Multi-Subscriber Event Dispatcher

export class EventBus {
  constructor() {
    this.observers = new Map();
  }

  subscribe(eventName, observer) {
    if (!this.observers.has(eventName)) {
      this.observers.set(eventName, new Set());
    }
    this.observers.get(eventName).add(observer);
    return () => this.unsubscribe(eventName, observer);
  }

  unsubscribe(eventName, observer) {
    if (this.observers.has(eventName)) {
      this.observers.get(eventName).delete(observer);
    }
  }

  publish(eventName, data) {
    const subscribers = this.observers.get(eventName) || new Set();
    const results = [];
    subscribers.forEach((obs) => {
      try {
        const res = obs.update(eventName, data);
        results.push(res);
      } catch (err) {
        console.error(err);
      }
    });
    return results;
  }
}

export class NotificationObserver {
  constructor(name = "NotificationService") {
    this.name = name;
  }
  update(event, data) {
    return {
      observer: this.name,
      type: "In-App Push Alert",
      message: `Delivered mobile push alert to ${data.student || "Resident"}: "${data.title || "Hostel invoice ready"}"`,
      timestamp: new Date().toLocaleTimeString(),
    };
  }
}

export class SocketObserver {
  constructor(name = "RealtimeSocketGateway") {
    this.name = name;
  }
  update(event, data) {
    return {
      observer: this.name,
      type: "WebSocket Broadcast",
      message: `Broadcasted event '${event}' to active channel: 'room-${data.roomNo || "general"}'`,
      timestamp: new Date().toLocaleTimeString(),
    };
  }
}

export class AuditObserver {
  constructor(name = "AuditLogService") {
    this.name = name;
  }
  update(event, data) {
    return {
      observer: this.name,
      type: "Audit Registry",
      message: `Appended hash-signed immutable entry: [${event}] Invoice: ${data.invoiceNo || "N/A"} Amount: Rs. ${data.amount || 0}`,
      timestamp: new Date().toLocaleTimeString(),
    };
  }
}

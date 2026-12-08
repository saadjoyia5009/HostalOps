// PATTERN: Singleton | CATEGORY: Creational | ROLE: Global Shared Instance

export class HostelConfig {
  static #instance = null;
  static #referenceCount = 0;

  constructor() {
    if (HostelConfig.#instance) {
      HostelConfig.#referenceCount++;
      return HostelConfig.#instance;
    }

    this.instanceId = `HC-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
    this.creationTimestamp = new Date().toLocaleTimeString();
    this.feePercent = 5;
    this.graceDays = 5;
    this.dueDay = 10;
    this.currency = "PKR";

    HostelConfig.#instance = this;
    HostelConfig.#referenceCount++;
  }

  static getInstance() {
    if (!HostelConfig.#instance) {
      new HostelConfig();
    } else {
      HostelConfig.#referenceCount++;
    }
    return HostelConfig.#instance;
  }

  static getStats() {
    return {
      instanceCount: HostelConfig.#instance ? 1 : 0,
      referenceCount: HostelConfig.#referenceCount,
    };
  }

  updateLateFee(newPercent) {
    this.feePercent = Number(newPercent);
  }

  updateGraceDays(newDays) {
    this.graceDays = Number(newDays);
  }
}

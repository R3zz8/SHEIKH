import type { IMonitor } from './monitor-interface';
import { TronMonitor } from './tron-monitor';

export class MonitorEngine {
  private static instance: MonitorEngine;
  private monitors: IMonitor[] = [];

  private constructor() {
    // Register monitors
    this.monitors.push(new TronMonitor());
    // Future: this.monitors.push(new EthereumMonitor());
  }

  public static getInstance(): MonitorEngine {
    if (!MonitorEngine.instance) {
      MonitorEngine.instance = new MonitorEngine();
    }
    return MonitorEngine.instance;
  }

  public async runAll() {
    console.log(`[MonitorEngine] Starting run at ${new Date().toISOString()}`);
    for (const monitor of this.monitors) {
      try {
        console.log(`[MonitorEngine] Running monitor for ${monitor.network}`);
        await monitor.processPending();
        await monitor.processConfirming();
      } catch (error) {
        console.error(`[MonitorEngine] Error running monitor for ${monitor.network}:`, error);
      }
    }
    console.log(`[MonitorEngine] Run finished at ${new Date().toISOString()}`);
  }
}

export const monitorEngine = MonitorEngine.getInstance();

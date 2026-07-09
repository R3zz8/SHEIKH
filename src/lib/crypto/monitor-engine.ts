import type { IMonitor } from './monitor-interface';
import { TronMonitor } from './tron-monitor';
import { AuditLogger } from '@/lib/audit';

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
    const startTime = new Date();
    process.env.NODE_ENV === "development" && console.log(`[MonitorEngine] Starting run at ${startTime.toISOString()}`);

    await AuditLogger.log({
      action: 'MONITOR_RUN_STARTED',
      metadata: { startTime: startTime.toISOString() }
    });

    const results: any = {};

    for (const monitor of this.monitors) {
      try {
        process.env.NODE_ENV === "development" && console.log(`[MonitorEngine] Running monitor for ${monitor.network}`);
        await monitor.processPending();
        await monitor.processConfirming();
        results[monitor.network] = 'SUCCESS';
      } catch (error: any) {
        console.error(`[MonitorEngine] Error running monitor for ${monitor.network}:`, error);
        results[monitor.network] = { status: 'FAILED', error: error.message };

        await AuditLogger.log({
          action: 'MONITOR_RUN_FAILED',
          metadata: { network: monitor.network, error: error.message, stack: error.stack }
        });
      }
    }

    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    process.env.NODE_ENV === "development" && console.log(`[MonitorEngine] Run finished at ${endTime.toISOString()}. Duration: ${duration}ms`);

    await AuditLogger.log({
      action: 'MONITOR_RUN_COMPLETED',
      metadata: {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationMs: duration,
        results
      }
    });
  }
}

export const monitorEngine = MonitorEngine.getInstance();

import { Network } from '@prisma/client';

export interface IMonitor {
  network: Network;
  processPending(): Promise<void>;
  processConfirming(): Promise<void>;
}

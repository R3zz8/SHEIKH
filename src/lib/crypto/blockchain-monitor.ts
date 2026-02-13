import { monitorEngine } from './monitor-engine';

export async function monitorTronBlockchain() {
  return await monitorEngine.runAll();
}

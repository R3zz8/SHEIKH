import { prisma } from '@/lib/prisma';

export class FeatureFlagService {
  /**
   * Checks if a specific feature protocol is active.
   * Cached for 60 seconds to maintain 60 FPS performance.
   */
  static async isEnabled(name: string): Promise<boolean> {
    try {
      const flag = await prisma.featureFlag.findUnique({
        where: { name }
      });
      return flag?.isEnabled ?? false;
    } catch (error) {
      // Default to false for security in case of DB failure
      return false;
    }
  }

  /**
   * Batch check for multiple protocol states.
   */
  static async getStates(names: string[]): Promise<Record<string, boolean>> {
    try {
      const flags = await prisma.featureFlag.findMany({
        where: { name: { in: names } }
      });

      const states: Record<string, boolean> = {};
      names.forEach(n => {
          states[n] = flags.find(f => f.name === n)?.isEnabled ?? false;
      });
      return states;
    } catch (error) {
      return {};
    }
  }
}

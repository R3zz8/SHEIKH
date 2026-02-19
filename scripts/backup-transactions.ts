import { prisma } from '../src/lib/prisma';
import fs from 'fs';
import path from 'path';

async function backup() {
  console.log('--- Starting Data Backup (Paginated) ---');

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(process.cwd(), 'backups');

  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
  }

  const BATCH_SIZE = 500;

  async function backupModel<
    T extends {
      findMany: (args: {
        take: number;
        skip: number;
        cursor?: { id: string };
        orderBy: { id: 'asc' | 'desc' };
      }) => Promise<Array<{ id: string }>>;
    },
  >(modelName: string, prismaModel: T) {
    const filePath = path.join(backupDir, `${modelName}_${timestamp}.jsonl`);
    const writeStream = fs.createWriteStream(filePath);
    let count = 0;
    let lastId: string | undefined = undefined;

    while (true) {
      const records: Array<{ id: string }> = await prismaModel.findMany({
        take: BATCH_SIZE,
        skip: lastId ? 1 : 0,
        cursor: lastId ? { id: lastId } : undefined,
        orderBy: { id: 'asc' },
      });

      if (records.length === 0) break;

      for (const record of records) {
        writeStream.write(JSON.stringify(record) + '\n');
        count++;
      }

      const lastRecord = records[records.length - 1];
      if (lastRecord) {
        lastId = lastRecord.id;
      } else {
        break;
      }
      console.log(`Progress for ${modelName}: ${count} records...`);
    }

    writeStream.end();
    console.log(`✅ Exported ${count} ${modelName} to ${filePath} (NDJSON format)`);
  }

  try {
    await backupModel('crypto_payments', prisma.cryptoPayment);
    await backupModel('balance_ledger', prisma.balanceLedger);
    console.log('--- Backup Completed Successfully ---');
  } catch (error: any) {
    console.error('❌ Backup failed:', error.message);
    process.exit(1);
  }
}

backup().catch(err => {
  console.error('Backup script failed:', err);
  process.exit(1);
});

import { Client } from 'pg';
import fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config();

async function run() {
  const sqlFile = process.argv[2] || 'alignment_fix.sql';
  console.log(`Reading SQL from ${sqlFile}`);
  const sql = fs.readFileSync(sqlFile, 'utf8');
  const client = new Client({
    connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to database');

    const statements = sql.split(';').filter(s => s.trim().length > 0);

    for (const statement of statements) {
      try {
        await client.query(statement);
      } catch (err: any) {
        if (err.code === '42P07' || err.code === '42710' || err.code === '42701' || err.code === '42P05') {
          console.log(`Skipping: ${err.message}`);
        } else {
          console.error(`Error executing statement: ${statement.substring(0, 100)}...`);
          console.error(err);
        }
      }
    }

    console.log('Finished applying SQL');
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

run();

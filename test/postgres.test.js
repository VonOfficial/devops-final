import assert from 'node:assert/strict';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;

test(
  'PostgreSQL responds to a query',
  { skip: connectionString ? false : 'DATABASE_URL is unset' },
  async (t) => {
    const client = new pg.Client({ connectionString });
    t.after(() => client.end());
    await client.connect();
    const result = await client.query('SELECT 1 AS value');
    assert.equal(result.rows[0].value, 1);
  },
);

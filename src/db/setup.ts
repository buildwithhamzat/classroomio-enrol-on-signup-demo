import { readFile } from 'node:fs/promises';

import { db } from '@db';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');

await db.query(schema);
await db.end();

console.log('Database is ready.');

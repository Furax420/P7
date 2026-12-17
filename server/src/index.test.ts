import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { basename, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const createdRecord = z.object({ id: z.string() });
let databaseDirectory: string | undefined;
let server: Server | undefined;
let database: typeof import('./prisma').prisma | undefined;
let apiUrl: string;

beforeAll(async () => {
  databaseDirectory = await mkdtemp(join('prisma', '.test-database-'));
  const databaseUrl = `file:./${basename(databaseDirectory)}/contacts.db`;
  vi.stubEnv('DATABASE_URL', databaseUrl);
  execFileSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], {
    // Prisma 5's Windows schema engine can fail to start without a Rust log filter.
    env: { ...process.env, DATABASE_URL: databaseUrl, RUST_LOG: process.env.RUST_LOG || 'info' },
    stdio: 'inherit',
  });

  const { default: app } = await import('./app');
  database = (await import('./prisma')).prisma;
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('The test API did not open a TCP port.');
  }
  apiUrl = `http://127.0.0.1:${address.port}/api`;
}, 20_000);

afterAll(async () => {
  try {
    if (server?.listening) {
      const closed = once(server, 'close');
      server.close();
      await closed;
    }
    await database?.$disconnect();
    if (databaseDirectory) {
      await rm(databaseDirectory, { recursive: true, force: true });
    }
  } finally {
    vi.unstubAllEnvs();
  }
});

function post(path: string, input: object) {
  return fetch(`${apiUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

describe('Contacts API with SQLite', () => {
  it('stores a contact linked to an organization and returns that link', async () => {
    const organizations = await post('/organizations', { name: 'Orion Test' });
    expect(organizations.status).toBe(201);
    const organization = createdRecord.parse(await organizations.json());

    const contacts = await post('/contacts', {
      firstName: 'Camille',
      lastName: 'Martin',
      email: 'camille@example.test',
      organizationId: organization.id,
    });
    expect(contacts.status).toBe(201);
    const contact = createdRecord.parse(await contacts.json());

    const response = await fetch(`${apiUrl}/contacts/${contact.id}`);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      email: 'camille@example.test',
      organizationId: organization.id,
      organization: { name: 'Orion Test' },
    });
  });

  it('rejects invalid contact data', async () => {
    const response = await post('/contacts', { firstName: 'Camille', email: 'invalid' });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid input data' });
  });
});

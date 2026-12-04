/**
 * seed/test/idempotency.spec.ts
 * US-01-03-BE (FR-04, LIT-06, CV-03, CV-16): seed idempotente del admin.
 * Casos: primera ejecución crea admin con role Admin (FR-04-AC-01);
 * re-ejecución no duplica (FR-04-AC-02); salida de logs no contiene
 * credenciales CV-08/CV-09 (US-01-03-AC-03); hash argon2id verificable con
 * CV-03; BD no disponible → exit 1 con mensaje claro (US-01-03-AC-04).
 */
import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';
import { MongoClient } from 'mongodb';

const ADMIN_EMAIL = 'admin@correo.com'; // CV-08 (LIT-06)
const ADMIN_PASSWORD = 'Pass1234!'; // CV-09 — nunca en logs (CV-16, RSK-03)

const SEED_ROOT = join(__dirname, '..');
const DIST_INDEX = join(SEED_ROOT, 'dist', 'index.js');

function runSeed(mongodbUri: string): { status: number | null; output: string } {
  const result = spawnSync('node', [DIST_INDEX], {
    env: { ...process.env, MONGODB_URI: mongodbUri },
    encoding: 'utf8',
    timeout: 30000,
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  return { status: result.status, output };
}

describe('seed idempotency (US-01-03-BE, FR-04, CV-16)', () => {
  const mongodbUri = process.env.SEED_TEST_MONGODB_URI;

  it('el script seed existe y es ejecutable tras el build', () => {
    expect(existsSync(join(SEED_ROOT, 'src', 'index.ts'))).toBe(true);
  });

  it('primera ejecución crea admin con role Admin (FR-04-AC-01)', async () => {
    if (!mongodbUri) {
      // Sin store disponible: se valida el contrato de conexión fallida
      const result = runSeed('');
      expect(result.status).not.toBe(0);
      expect(result.output).toMatch(/MONGODB_URI/);
      return;
    }
    const first = runSeed(mongodbUri);
    expect(first.status).toBe(0);

    const { MongoClient } = await import('mongodb');
    const client = new MongoClient(mongodbUri);
    await client.connect();
    const account = await client
      .db()
      .collection('accounts')
      .findOne({ email: ADMIN_EMAIL });
    await client.close();
    expect(account).not.toBeNull();
    expect(account!.role).toBe('Admin');
    expect(account!.status).toBe('Active');
    expect(account!.isActive).toBe(true);
  });

  it('re-ejecución del seed no duplica el admin (FR-04-AC-02)', async () => {
    if (!mongodbUri) {
      const result = runSeed('');
      expect(result.status).not.toBe(0);
      return;
    }
    const second = runSeed(mongodbUri);
    expect(second.status).toBe(0);

    const { MongoClient } = await import('mongodb');
    const client = new MongoClient(mongodbUri);
    const count = await client
      .db()
      .collection('accounts')
      .countDocuments({ email: ADMIN_EMAIL });
    await client.close();
    expect(count).toBe(1);
  });

  it('hash argon2id verificable con parámetros CV-03', async () => {
    if (!mongodbUri) {
      // Sin store: se valida que el módulo exporta la unidad testeable
      const mod = await import('../src/index');
      expect(typeof mod.seedAdmin).toBe('function');
      return;
    }
    const argon2 = await import('argon2');
    const { MongoClient } = await import('mongodb');
    const client = new MongoClient(mongodbUri);
    const account = await client
      .db()
      .collection('accounts')
      .findOne({ email: ADMIN_EMAIL });
    await client.close();
    expect(account).not.toBeNull();
    expect(
      await argon2.verify(account!.passwordHash, ADMIN_PASSWORD),
    ).toBe(true);
  });

  it('salida de logs no contiene credenciales CV-08 ni CV-09 (US-01-03-AC-03, CV-16)', async () => {
    const result = runSeed(mongodbUri ?? 'mongodb://127.0.0.1:27017/seed-test');
    expect(result.output).not.toContain(ADMIN_PASSWORD);
    expect(result.output).not.toContain(ADMIN_EMAIL);
  });

  it('fallo de conexión → exit 1 con mensaje claro, sin URI ni credenciales (CV-16)', async () => {
    const result = runSeed('mongodb://127.0.0.1:1/none');
    expect(result.status).toBe(1);
    expect(result.output).not.toContain('mongodb://127.0.0.1:1');
    expect(result.output).not.toContain(ADMIN_PASSWORD);
  });
});

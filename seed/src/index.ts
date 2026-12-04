/**
 * seed/src/index.ts — job seed idempotente del admin (US-01-03-BE).
 *
 * FR-04 / LIT-06: upsert idempotente del admin (CV-08: admin@correo.com) con
 * hashing argon2id CV-03 (m=19 MiB, t=2, p=1 — ADR-007, OQ-f7962195).
 * Re-ejecución no duplica (FR-04-AC-02) ni sobrescribe cambios posteriores de
 * contraseña (PAT-05-02). Credenciales nunca en logs (CV-16, RSK-03,
 * US-01-03-AC-03). BD no disponible → exit 1 con mensaje claro (CV-16,
 * US-01-03-AC-04).
 */
import mongoose from 'mongoose';
import argon2 from 'argon2';

/** Parámetros argon2id OWASP (CV-03, ADR-007): m=19 MiB, t=2, p=1. */
const ARGON2_PARAMS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

/** Credenciales semilla (LIT-06, CV-08/CV-09) — nunca en logs (CV-16). */
const SEED_ADMIN_EMAIL = 'admin@correo.com';
const SEED_ADMIN_PASSWORD = 'Pass1234!';

/**
 * Upsert idempotente del admin (PAT-05-02): crea el admin si no existe;
 * si ya existe, no duplica y no sobrescribe cambios posteriores (FR-04-AC-02).
 * Unidad testeable exportada.
 */
export async function seedAdmin(): Promise<'created' | 'existing'> {
  const accounts = mongoose.connection.collection('accounts');
  const existing = await accounts.findOne({ email: SEED_ADMIN_EMAIL });
  if (existing) {
    // FR-04-AC-02: re-ejecución no duplica ni sobrescribe
    return 'existing';
  }
  const passwordHash = await argon2.hash(SEED_ADMIN_PASSWORD, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  await accounts.insertOne({
    email: SEED_ADMIN_EMAIL,
    passwordHash,
    role: 'Admin',
    status: 'Active',
    isActive: true,
  });
  return 'created';
}

/**
 * Conecta al store vía MONGODB_URI, ejecuta el upsert idempotente del admin
 * y termina con exit 0 (éxito) o exit 1 (fallo claro, CV-16).
 */
export async function connectAndExit(): Promise<void> {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    // Fallo controlado: mensaje claro sin exponer credenciales (CV-16)
    console.error('[seed] MONGODB_URI no está definida; no se puede conectar al store');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongodbUri, { serverSelectionTimeoutMS: 10000 });
    const outcome = await seedAdmin();
    // Log sin credenciales: solo el resultado del upsert (CV-16, RSK-03)
    console.log(
      `[seed] admin semilla ${outcome === 'created' ? 'creado' : 'ya existente (upsert idempotente)'}; seed completado`,
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch {
    // Nunca imprimir la URI ni credenciales (CV-16)
    console.error('[seed] no se pudo completar el seed; revise MONGODB_URI');
    process.exit(1);
  }
}

// Ejecutar solo como proceso principal (no al importar el módulo en tests)
if (require.main === module) {
  connectAndExit();
}

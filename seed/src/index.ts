/**
 * seed/src/index.ts — job seed idempotente mínimo (US-08-01-INFRA).
 *
 * CV-15: re-ejecutar el arranque no duplica datos y ningún servicio falla.
 * ASM-04: este slice solo verifica conectividad al store y termina limpio;
 * la creación del admin semilla es US-01-03-BE.
 * CV-16: credenciales del admin semilla nunca en logs (RSK-03).
 */
import mongoose from 'mongoose';

/**
 * Conecta al store vía MONGODB_URI y termina con exit 0.
 * Reutilizable por el seed real de US-01-03-BE.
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
    console.log('[seed] conexión al store verificada; seed idempotente completado (sin datos en este slice, ASM-04)');
    await mongoose.disconnect();
    process.exit(0);
  } catch {
    // Nunca imprimir la URI ni credenciales (CV-16)
    console.error('[seed] no se pudo conectar al store; revise MONGODB_URI');
    process.exit(1);
  }
}

connectAndExit();

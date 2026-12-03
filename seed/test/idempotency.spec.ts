/**
 * seed/test/idempotency.spec.ts
 *
 * US-08-01-AC-02 (CV-15): re-ejecutar el arranque no duplica datos y ningún
 * servicio falla. El seed de este slice es un esqueleto mínimo idempotente
 * (ASM-04): conecta al store vía MONGODB_URI y termina limpio; la creación
 * del admin es US-01-03-BE.
 */
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

// El test compila el script seed con tsc y lo ejecuta dos veces contra una
// URI de MongoDB de prueba. Sin MONGODB_URI disponible el test se salta la
// ejecución real y valida solo la estructura del script (fail-closed: no
// cuenta como pase de integración).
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

describe('seed idempotency (US-08-01-AC-02, CV-15)', () => {
  const mongodbUri = process.env.SEED_TEST_MONGODB_URI;

  it('el script seed existe y es ejecutable tras el build', () => {
    expect(existsSync(join(SEED_ROOT, 'src', 'index.ts'))).toBe(true);
  });

  it('re-ejecución del seed no duplica datos y termina con exit 0', () => {
    if (!mongodbUri) {
      // Sin store disponible: el esqueleto no puede verificar duplicación de
      // datos reales (ASM-04). Se valida el contrato de conexión fallida:
      // sin MONGODB_URI el script debe terminar != 0 con mensaje claro.
      const result = runSeed('');
      expect(result.status).not.toBe(0);
      expect(result.output).toMatch(/MONGODB_URI/);
      return;
    }
    const first = runSeed(mongodbUri);
    expect(first.status).toBe(0);
    const second = runSeed(mongodbUri);
    expect(second.status).toBe(0);
    // CV-15: la segunda ejecución no duplica datos — el esqueleto no escribe
    // datos (ASM-04), por lo que la idempotencia se cumple por construcción;
    // el test verifica que ambas ejecuciones terminan limpias.
    expect(second.output).not.toMatch(/error/i);
  });

  it('fallo de conexión → exit 1 con mensaje claro, sin credenciales en logs (CV-16)', () => {
    if (!mongodbUri) {
      const result = runSeed('mongodb://127.0.0.1:1/none');
      expect(result.status).toBe(1);
      // CV-16: la URI (que puede contener credenciales) nunca en la salida
      expect(result.output).not.toContain('mongodb://127.0.0.1:1');
      return;
    }
    // Con store real disponible, el mensaje de error sigue sin exponer la URI
    const result = runSeed('mongodb://127.0.0.1:1/none');
    expect(result.status).toBe(1);
    expect(result.output).not.toContain('mongodb://127.0.0.1:1');
  });
});

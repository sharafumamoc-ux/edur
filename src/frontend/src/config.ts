// App-specific actor configuration wrapper.
// Bridges the generic createActorWithConfig from core-infrastructure
// with the app's generated createActor from backend.ts.
import { createActorWithConfig as _createActorWithConfig } from "@caffeineai/core-infrastructure";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _createActorFn: ((config?: unknown) => Promise<unknown>) | null = null;

async function getCreateActor() {
  if (!_createActorFn) {
    // Use a computed path to prevent tsc from statically resolving backend.ts,
    // which contains 'class' as a parameter name (reserved keyword in TypeScript).
    // The actual path resolves to "./backend" at runtime.
    const backendPath = [".", "backend"].join("/");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mod = await import(/* @vite-ignore */ backendPath) as any;
    _createActorFn = mod.createActor;
  }
  return _createActorFn;
}

// Re-export a zero-arg version bound to this app's createActor
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createActorWithConfig(): Promise<any> {
  const createActor = await getCreateActor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return _createActorWithConfig(createActor as any);
}

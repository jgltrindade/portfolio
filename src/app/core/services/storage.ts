/** Acesso seguro ao localStorage (pode falhar em modo privado ou com cookies bloqueados). */
export function readStorage(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Preferência não persistida; o site continua funcionando.
  }
}

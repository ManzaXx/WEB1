// Cliente del API propio, para los Client Components. Es la única puerta del navegador a la sala:
// la cookie es httpOnly, así que el JavaScript no puede leerla ni escribirla, solo pedírselo a /api/sala.
// Convierte cualquier respuesta de error en un ErrorSala con el mensaje en español que dio el servidor.

export class ErrorSala extends Error {
  constructor(
    message: string,
    readonly estado: number,
    readonly codigo: string,
  ) {
    super(message);
    this.name = "ErrorSala";
  }
}

const RUTA = "/api/sala";

async function llamar<T>(ruta: string, metodo: string, cuerpo?: unknown, fetcher: typeof fetch = fetch): Promise<T | null> {
  let respuesta: Response;
  try {
    respuesta = await fetcher(ruta, {
      method: metodo,
      headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      cache: "no-store",
    });
  } catch {
    throw new ErrorSala("No hay conexión. Revisa tu red y vuelve a probar.", 0, "sin-conexion");
  }

  if (respuesta.status === 204) return null;
  const datos: unknown = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const error = (datos as { error?: { mensaje?: string; codigo?: string } } | null)?.error;
    throw new ErrorSala(error?.mensaje ?? "Algo ha fallado en tu sala. Vuelve a probar.", respuesta.status, error?.codigo ?? "desconocido");
  }
  return datos as T;
}

export const salaApi = {
  colgar: (obraId: number, f?: typeof fetch) => llamar(RUTA, "POST", { obraId }, f),
  descolgar: (obraId: number, f?: typeof fetch) => llamar(`${RUTA}/${obraId}`, "DELETE", undefined, f),
  anotar: (obraId: number, nota: string, f?: typeof fetch) => llamar(`${RUTA}/${obraId}`, "PATCH", { nota }, f),
  mover: (obraId: number, posicion: number, f?: typeof fetch) => llamar(`${RUTA}/${obraId}`, "PATCH", { posicion }, f),
  renombrar: (titulo: string, f?: typeof fetch) => llamar<{ titulo: string }>(RUTA, "PATCH", { titulo }, f),
  vaciar: (f?: typeof fetch) => llamar(RUTA, "DELETE", undefined, f),
};

export function mensajeDe(error: unknown): string {
  return error instanceof ErrorSala ? error.message : "Algo ha fallado. Vuelve a probar.";
}

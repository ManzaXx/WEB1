import "server-only";
import { cookies } from "next/headers";
import { COOKIE_SALA, conObras } from "./http";
import { deserializarSala } from "./modelo";

// Lectura de la sala desde los Server Components. Usa cookies(), una API de petición: quien la
// llame tiene que ir dentro de un <Suspense> para que el resto de la página siga siendo estático.

export async function leerSalaServidor() {
  return deserializarSala((await cookies()).get(COOKIE_SALA)?.value);
}

export async function leerSalaConObras() {
  return conObras(await leerSalaServidor());
}

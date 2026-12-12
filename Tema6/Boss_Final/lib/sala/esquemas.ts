import { z } from "zod";
import { MAX_NOTA, MAX_TITULO } from "./modelo";

// Cuerpos que acepta el API propio (/api/sala). Mismo esquema en servidor y cliente: el cliente
// lo usa para avisar antes de enviar y el servidor para no fiarse de lo que llega.

export const ColgarSchema = z.object({
  obraId: z.number({ error: "Falta el id de la obra." }).int("El id tiene que ser un entero.").positive("El id tiene que ser positivo."),
  nota: z.string().max(MAX_NOTA, `La nota no puede pasar de ${MAX_NOTA} caracteres.`).optional(),
});

export const EditarPiezaSchema = z
  .object({
    nota: z.string().max(MAX_NOTA, `La nota no puede pasar de ${MAX_NOTA} caracteres.`).optional(),
    posicion: z.number().int("La posición tiene que ser un entero.").min(0, "La posición empieza en 0.").optional(),
  })
  .strict()
  .refine((cuerpo) => cuerpo.nota !== undefined || cuerpo.posicion !== undefined, {
    message: "Manda una nota, una posición o las dos.",
  });

export const EditarSalaSchema = z
  .object({
    titulo: z
      .string({ error: "Falta el título." })
      .trim()
      .min(1, "El título no puede quedar vacío.")
      .max(MAX_TITULO, `El título no puede pasar de ${MAX_TITULO} caracteres.`),
  })
  .strict();

/** Id de obra en la URL (/api/sala/28560). */
export const IdObraSchema = z.coerce.number().int().positive().max(999_999_999);

export type ColgarCuerpo = z.infer<typeof ColgarSchema>;
export type EditarPiezaCuerpo = z.infer<typeof EditarPiezaSchema>;

/** Errores de Zod como { campo: "mensaje" } para devolverlos en el 422. */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const campos: Record<string, string> = {};
  for (const issue of error.issues) {
    const clave = issue.path.join(".") || "_";
    campos[clave] ??= issue.message;
  }
  return campos;
}

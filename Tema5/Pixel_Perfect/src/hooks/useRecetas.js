import { useEffect, useState } from "react";
import { buscarEnMealDB } from "../api/mealdb.js";

const ESPERA_MS = 400; // no se busca en cada tecla, sino cuando dejas de escribir

// Busca en TheMealDB las recetas para tus ingredientes (ya normalizados).
// Devuelve { fase, datos, reintentar }:
//   fase "vacio"       -> no has escrito nada
//   fase "cargando"    -> primera búsqueda, todavía sin datos
//   fase "refrescando" -> ya hay datos en pantalla y llegan los nuevos
//   fase "listo"       -> datos al día
//   fase "error"       -> la red falló (el probador usa entonces las recetas de muestra)
export function useRecetas(ingredientes, soloVegetarianas) {
  // La clave resume la búsqueda en un texto: el efecto solo se repite si cambia
  const clave = `${ingredientes.join(",")}|${soloVegetarianas}`;
  const [estado, setEstado] = useState({ fase: "cargando", datos: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const [lista, veg] = clave.split("|");
    const buscadas = lista ? lista.split(",") : [];
    if (buscadas.length === 0) {
      setEstado({ fase: "vacio", datos: null });
      return;
    }

    // AbortController: si escribes otra cosa antes de que llegue la respuesta,
    // la petición vieja se cancela y no pisa a la nueva
    const control = new AbortController();
    const temporizador = setTimeout(async () => {
      setEstado((previo) => ({ ...previo, fase: previo.datos ? "refrescando" : "cargando" }));
      try {
        const datos = await buscarEnMealDB(buscadas, {
          soloVegetarianas: veg === "true",
          signal: control.signal,
        });
        setEstado({ fase: "listo", datos });
      } catch (error) {
        if (error.name === "AbortError") return;
        setEstado({ fase: "error", datos: null });
      }
    }, ESPERA_MS);

    // Limpieza: al cambiar la búsqueda (o desmontar) se cancela todo
    return () => {
      clearTimeout(temporizador);
      control.abort();
    };
  }, [clave, intento]);

  return { ...estado, reintentar: () => setIntento((n) => n + 1) };
}

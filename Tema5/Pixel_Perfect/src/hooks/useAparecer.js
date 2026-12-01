import { useEffect, useRef, useState } from "react";

// Devuelve [ref, visto]: visto pasa a true la primera vez que el elemento
// entra en pantalla (IntersectionObserver) y ya no vuelve a false.
// Se usa para lanzar animate-aparecer en las piezas de cada sección.
export function useAparecer() {
  const ref = useRef(null);
  const [visto, setVisto] = useState(false);

  useEffect(() => {
    const nodo = ref.current;
    if (!nodo || visto) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisto(true);
          observador.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [visto]);

  return [ref, visto];
}

// Clases de entrada: ocultas hasta verse y luego suben con opacidad.
// motion-safe: con "reducir movimiento" activado nada se oculta ni se mueve.
export function entrada(visto) {
  return visto ? "motion-safe:animate-aparecer" : "motion-safe:opacity-0";
}

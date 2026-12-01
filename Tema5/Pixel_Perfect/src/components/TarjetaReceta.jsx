// Una receta del probador. En móvil es una fila (foto pequeña + texto, grid de
// 2 columnas); desde sm pasa a tarjeta con la foto arriba (flex-col).
// La key es el id: una receta que entra nueva hace su pequeña entrada
// (animate-asomar) y las que ya estaban solo mueven su barra.
const MAX_FALTAN = 3;

export default function TarjetaReceta({ receta }) {
  const { nombre, foto, porcentaje, faltan, detalle, enlace } = receta;
  const visibles = faltan.slice(0, MAX_FALTAN);
  const resto = faltan.length - visibles.length;

  return (
    <li className="grid grid-cols-[6rem_1fr] overflow-hidden rounded-iman bg-leche text-tinta motion-safe:animate-asomar sm:flex sm:flex-col dark:bg-noche dark:text-escarcha">
      {foto ? (
        <img
          src={foto}
          alt={nombre}
          width="350"
          height="350"
          loading="lazy"
          className="size-full object-cover sm:aspect-[16/10] sm:h-auto"
        />
      ) : (
        <div className="bg-chicle sm:aspect-[16/10]" aria-hidden="true" />
      )}

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 text-xl leading-tight font-extrabold break-words">{nombre}</p>
          <p className="shrink-0 text-frase font-black tabular-nums">{porcentaje}&nbsp;%</p>
        </div>

        {/* Barra de aprovechamiento: el relleno se escala con transform
            (no se anima el width) hasta el % que ya tienes */}
        <div
          role="img"
          aria-label={`Tienes el ${porcentaje} % de los ingredientes`}
          className="mt-3 h-3 overflow-hidden rounded-full bg-chicle dark:bg-chicle-noche"
        >
          <div
            className="h-full origin-left rounded-full bg-fucsia transition-transform duration-300 ease-cartel"
            style={{ transform: `scaleX(${porcentaje / 100})` }}
          />
        </div>

        <p className="mt-3 text-base text-tostado dark:text-ceniza">
          {faltan.length === 0 ? (
            <strong className="font-extrabold text-tinta dark:text-escarcha">Lo tienes todo</strong>
          ) : (
            <>
              Falta:{" "}
              <strong className="font-extrabold text-tinta dark:text-escarcha">
                {visibles.join(", ")}
              </strong>
              {resto > 0 && ` y ${resto} más`}
            </>
          )}
        </p>

        {/* mt-auto empuja esta fila al fondo: todas las tarjetas acaban alineadas */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-3 text-base">
          {detalle && <span className="text-tostado dark:text-ceniza">{detalle}</span>}
          {enlace && (
            <a
              href={enlace}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4 hover:decoration-fucsia focus-visible:outline-3 focus-visible:outline-tinta dark:focus-visible:outline-chicle"
            >
              ver la receta
              <span className="sr-only"> de {nombre} en TheMealDB (se abre en otra pestaña)</span>
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

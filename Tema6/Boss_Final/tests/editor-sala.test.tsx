import { errorApi, respuestaJson, router } from "./mocks-next";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EditorSala } from "@/components/EditorSala";
import type { SalaConObras } from "@/lib/sala/http";

const fetchFalso = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchFalso.mockReset();
  router.refresh.mockReset();
  vi.stubGlobal("fetch", fetchFalso);
});

const obra = (id: number, titulo: string) => ({
  id,
  titulo,
  artista: "Claude Monet",
  artistaId: 1844,
  fecha: "1870",
  tipo: "Painting",
  imagen: { url: `https://openaccess-cdn.clevelandart.org/${id}.jpg`, ancho: 900, alto: 700 },
  imagenGrande: null,
});

const SALA: SalaConObras = {
  titulo: "Luz de tarde",
  max: 10,
  total: 3,
  piezas: [
    { obraId: 1, nota: "", colgadaEn: 0, obra: obra(1, "Primera") },
    { obraId: 2, nota: "Mi favorita", colgadaEn: 0, obra: obra(2, "Segunda") },
    { obraId: 3, nota: "", colgadaEn: 0, obra: obra(3, "Tercera") },
  ],
};

/** Títulos de las obras en el orden en que se ven en la lista. */
const ordenVisible = () =>
  within(screen.getByRole("list", { name: "" }))
    .getAllByRole("heading", { level: 3 })
    .map((h) => h.textContent);

describe("EditorSala", () => {
  it("reordena al momento y manda la nueva posición al API", async () => {
    fetchFalso.mockResolvedValue(respuestaJson({ obraId: 1, posicion: 1 }));
    render(<EditorSala inicial={SALA} />);

    await userEvent.click(screen.getByRole("button", { name: "Atrasar «Primera»" }));

    expect(ordenVisible()).toEqual(["Segunda", "Primera", "Tercera"]);
    expect(fetchFalso).toHaveBeenCalledWith("/api/sala/1", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ posicion: 1 }) }));
    expect(await screen.findByRole("status")).toHaveTextContent("ahora va en el lugar 2 de 3");
  });

  it("si el servidor rechaza el cambio, deshace el orden y explica por qué", async () => {
    fetchFalso.mockResolvedValue(errorApi(404, "pieza-inexistente", "Esa obra no está colgada en tu sala."));
    render(<EditorSala inicial={SALA} />);

    await userEvent.click(screen.getByRole("button", { name: "Adelantar «Tercera»" }));

    expect(await screen.findByText("Esa obra no está colgada en tu sala.")).toBeInTheDocument();
    expect(ordenVisible()).toEqual(["Primera", "Segunda", "Tercera"]);
  });

  it("la primera obra no se puede adelantar ni la última atrasar", () => {
    render(<EditorSala inicial={SALA} />);
    expect(screen.getByRole("button", { name: "Adelantar «Primera»" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Atrasar «Tercera»" })).toBeDisabled();
  });

  it("guarda la nota con Ctrl + Enter y solo ofrece guardar si ha cambiado", async () => {
    fetchFalso.mockResolvedValue(respuestaJson({ obraId: 1, nota: "Luz de nieve" }));
    render(<EditorSala inicial={SALA} />);
    const [campo] = screen.getAllByLabelText("Tu nota para la cartela");

    expect(screen.queryByRole("button", { name: "Guardar nota" })).not.toBeInTheDocument();
    await userEvent.type(campo, "Luz de nieve");
    expect(screen.getByRole("button", { name: "Guardar nota" })).toBeInTheDocument();
    expect(screen.getByText("12/100")).toBeInTheDocument();

    await userEvent.keyboard("{Control>}{Enter}{/Control}");

    expect(fetchFalso).toHaveBeenCalledWith("/api/sala/1", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ nota: "Luz de nieve" }) }));
    expect(await screen.findByRole("status")).toHaveTextContent("Nota guardada");
  });

  it("descolgar quita la obra y refresca la cabecera", async () => {
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }));
    render(<EditorSala inicial={SALA} />);

    const fila = screen.getByRole("heading", { name: "Segunda" }).closest("li")!;
    await userEvent.click(within(fila).getByRole("button", { name: "Descolgar" }));

    expect(ordenVisible()).toEqual(["Primera", "Tercera"]);
    expect(fetchFalso.mock.calls[0][1]?.method).toBe("DELETE");
    expect(router.refresh).toHaveBeenCalled();
  });

  it("descolgar se puede deshacer: vuelve a su sitio con su nota", async () => {
    fetchFalso.mockImplementation(async (_url, init) => (init?.method === "DELETE" ? new Response(null, { status: 204 }) : respuestaJson({}, 200)));
    render(<EditorSala inicial={SALA} />);

    const fila = screen.getByRole("heading", { name: "Segunda" }).closest("li")!;
    await userEvent.click(within(fila).getByRole("button", { name: "Descolgar" }));
    await userEvent.click(await screen.findByRole("button", { name: "Deshacer" }));

    expect(ordenVisible()).toEqual(["Primera", "Segunda", "Tercera"]);
    const llamadas = fetchFalso.mock.calls.slice(1).map(([url, init]) => `${init?.method} ${url} ${init?.body ?? ""}`);
    expect(llamadas).toEqual([
      'POST /api/sala {"obraId":2}',
      'PATCH /api/sala/2 {"nota":"Mi favorita"}',
      'PATCH /api/sala/2 {"posicion":1}',
    ]);
    expect(await screen.findByRole("status")).toHaveTextContent("vuelve a estar en su sitio");
  });

  it("vaciar pide confirmación antes de borrar nada", async () => {
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }));
    render(<EditorSala inicial={SALA} />);

    await userEvent.click(screen.getByRole("button", { name: "Vaciar la sala" }));
    expect(fetchFalso).not.toHaveBeenCalled();
    expect(screen.getByText("¿Descolgar las 3 obras?")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Sí, vaciar la sala" }));
    expect(await screen.findByRole("heading", { name: "Tu pared está vacía" })).toBeInTheDocument();
  });

  it("el enlace para compartir lleva el título y el orden de las obras", () => {
    render(<EditorSala inicial={SALA} />);
    expect(screen.getByRole("link", { name: "Ver cómo la ven otros" })).toHaveAttribute("href", "/expo/luz-de-tarde--1-2-3");
  });

  it("sin obras invita a ir a la colección", () => {
    render(<EditorSala inicial={{ ...SALA, piezas: [], total: 0 }} />);
    expect(screen.getByRole("heading", { name: "Tu pared está vacía" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a la colección" })).toHaveAttribute("href", "/coleccion");
  });
});

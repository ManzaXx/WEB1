import "./mocks-next";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Visita, type ParadaVisita } from "@/components/Visita";

const parada = (obraId: number, titulo: string, nota = ""): ParadaVisita => ({
  obraId,
  titulo,
  nota,
  artista: "Vincent van Gogh",
  fecha: "1889",
  imagen: { url: `https://openaccess-cdn.clevelandart.org/${obraId}.jpg`, ancho: 900, alto: 700 },
  miniatura: null,
  pared: { h: 40, s: 20 },
});

const PARADAS = [parada(1, "Primera", "Empieza aquí"), parada(2, "Segunda"), parada(3, "Tercera")];
const obraActual = () => screen.getByRole("heading", { level: 2 }).textContent;

describe("Visita guiada", () => {
  it("empieza por la primera obra con su nota en la cartela", () => {
    render(<Visita titulo="Luz de tarde" paradas={PARADAS} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Luz de tarde");
    expect(obraActual()).toBe("Primera");
    expect(screen.getByText("“Empieza aquí”")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "← Anterior" })).toBeDisabled();
  });

  it("avanza y retrocede con los botones", async () => {
    render(<Visita titulo="x" paradas={PARADAS} />);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente →" }));
    expect(obraActual()).toBe("Segunda");
    await userEvent.click(screen.getByRole("button", { name: "← Anterior" }));
    expect(obraActual()).toBe("Primera");
  });

  it("se recorre con las flechas, Inicio y Fin", () => {
    render(<Visita titulo="x" paradas={PARADAS} />);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(obraActual()).toBe("Segunda");
    fireEvent.keyDown(window, { key: "End" });
    expect(obraActual()).toBe("Tercera");
    fireEvent.keyDown(window, { key: "ArrowRight" }); // no se sale del final
    expect(obraActual()).toBe("Tercera");
    fireEvent.keyDown(window, { key: "Home" });
    expect(obraActual()).toBe("Primera");
  });

  it("las flechas no mueven la visita mientras se escribe en un campo", () => {
    render(
      <>
        <input aria-label="campo" />
        <Visita titulo="x" paradas={PARADAS} />
      </>,
    );
    fireEvent.keyDown(screen.getByLabelText("campo"), { key: "ArrowRight" });
    expect(obraActual()).toBe("Primera");
  });

  it("en la última obra ofrece volver al montaje y marca la miniatura actual", async () => {
    render(<Visita titulo="x" paradas={PARADAS} />);
    await userEvent.click(screen.getByRole("button", { name: "Obra 3: Tercera" }));
    expect(obraActual()).toBe("Tercera");
    expect(screen.getByRole("button", { name: "Obra 3: Tercera" })).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("link", { name: "Fin: volver al montaje" })).toHaveAttribute("href", "/sala");
  });

  it("la pared toma el color calculado de la obra actual", async () => {
    const { container } = render(<Visita titulo="x" paradas={[parada(1, "A"), { ...parada(2, "B"), pared: { h: 200, s: 30 } }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente →" }));
    const pared = container.querySelector(".muro-obra") as HTMLElement;
    expect(pared.style.getPropertyValue("--muro-h")).toBe("200");
  });
});

import { errorApi, respuestaJson, router } from "./mocks-next";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BotonColgar } from "@/components/BotonColgar";

// Comportamiento del botón tal como lo vive el usuario: lo que ve, lo que oye el lector de pantalla
// (role="status") y qué le pide al servidor. fetch es un doble: el API real se testea aparte.

const fetchFalso = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchFalso.mockReset();
  router.refresh.mockReset();
  vi.stubGlobal("fetch", fetchFalso);
});

const pintar = (props: Partial<Parameters<typeof BotonColgar>[0]> = {}) =>
  render(<BotonColgar obraId={135382} titulo="The Red Kerchief" colgadaInicial={false} llenaInicial={false} {...props} />);

describe("BotonColgar", () => {
  it("cuelga la obra con un POST a nuestro API y pasa a «Descolgar»", async () => {
    fetchFalso.mockResolvedValue(respuestaJson({ obraId: 135382 }, 201));
    pintar();

    await userEvent.click(screen.getByRole("button", { name: "Colgar en mi sala" }));

    const boton = await screen.findByRole("button", { name: "Descolgar de mi sala" });
    expect(boton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("«The Red Kerchief» cuelga ya en tu sala.");
    expect(screen.getByRole("link", { name: "Ver tu exposición" })).toHaveAttribute("href", "/sala");

    const [url, init] = fetchFalso.mock.calls[0];
    expect(url).toBe("/api/sala");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ obraId: 135382 });
    expect(router.refresh).toHaveBeenCalledOnce(); // para que la cabecera cuente la obra nueva
  });

  it("si ya estaba colgada, la descuelga con un DELETE", async () => {
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }));
    pintar({ colgadaInicial: true });

    await userEvent.click(screen.getByRole("button", { name: "Descolgar de mi sala" }));

    expect(await screen.findByRole("button", { name: "Colgar en mi sala" })).toHaveAttribute("aria-pressed", "false");
    expect(fetchFalso.mock.calls[0][0]).toBe("/api/sala/135382");
    expect(fetchFalso.mock.calls[0][1]?.method).toBe("DELETE");
  });

  it("si la sala está llena enseña el mensaje del servidor y no la da por colgada", async () => {
    fetchFalso.mockResolvedValue(errorApi(409, "sala-llena", "Tu sala ya tiene 10 obras. Descuelga alguna para hacer hueco."));
    pintar();

    await userEvent.click(screen.getByRole("button", { name: "Colgar en mi sala" }));

    expect(await screen.findByText("Tu sala ya tiene 10 obras. Descuelga alguna para hacer hueco.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Colgar en mi sala" })).toHaveAttribute("aria-pressed", "false");
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it("si el servidor dice que ya estaba colgada (otra pestaña), le da la razón", async () => {
    fetchFalso.mockResolvedValue(errorApi(409, "obra-repetida", "Esa obra ya está colgada en tu sala."));
    pintar();

    await userEvent.click(screen.getByRole("button", { name: "Colgar en mi sala" }));

    expect(await screen.findByRole("button", { name: "Descolgar de mi sala" })).toBeInTheDocument();
  });

  it("sin conexión lo explica en vez de fallar en silencio", async () => {
    fetchFalso.mockRejectedValue(new TypeError("Failed to fetch"));
    pintar();

    await userEvent.click(screen.getByRole("button", { name: "Colgar en mi sala" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/No hay conexión/);
  });

  it("con la sala llena avisa desde el principio", () => {
    pintar({ llenaInicial: true });
    expect(screen.getByRole("status")).toHaveTextContent(/Tu sala está llena/);
  });
});

// Del color medio de un cuadro (RGB) al tono de la pared donde se cuelga (HSL).
// Lógica pura: la lectura de la imagen con sharp está en api.ts.

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export function rgbAHsl(r: number, g: number, b: number): Hsl {
  const [rr, gg, bb] = [r, g, b].map((v) => Math.min(Math.max(v, 0), 255) / 255);
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rr) h = (gg - bb) / d + (gg < bb ? 6 : 0);
  else if (max === gg) h = (bb - rr) / d + 2;
  else h = (rr - gg) / d + 4;
  return { h: Math.round(h * 60) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}

/**
 * Tono y saturación para la pared: se queda con el tono del cuadro y limita la saturación para que
 * la pared acompañe sin competir. La luminosidad la fija el CSS (.muro-obra), así la tinta siempre
 * contrasta. Un cuadro casi gris da una pared casi neutra.
 */
export function colorDePared({ h, s }: Hsl): { h: number; s: number } {
  return { h, s: Math.min(Math.round(s * 0.6), 30) };
}

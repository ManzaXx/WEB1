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
 * Tono y saturación para la pared: se queda con el tono del cuadro y limita la saturación (35 % como mucho) para que
 * la pared acompañe sin competir. La luminosidad la fija el CSS (.muro-obra), así la tinta siempre
 * contrasta. Un cuadro casi gris da una pared casi neutra.
 */
export function colorDePared({ h, s }: Hsl): { h: number; s: number } {
  return { h, s: Math.min(Math.round(s * 0.9), 35) };
}

/**
 * Tono predominante de una imagen a partir de sus píxeles RGB (r, g, b, r, g, b…).
 * Cada píxel pesa según su croma (lo vivo que es su color): los grises, negros y blancos casi no
 * cuentan, así una obra con un cielo naranja sobre mucho fondo oscuro da naranja y no gris.
 * El tono se promedia como ángulo (media circular): la media de 350° y 10° es 0°, no 180°.
 */
export function tonoPredominante(pixeles: ArrayLike<number>): Hsl {
  let x = 0;
  let y = 0;
  let pesoTotal = 0;
  let saturacion = 0;
  let luz = 0;
  const n = Math.floor(pixeles.length / 3);

  for (let i = 0; i < n; i++) {
    const { h, s, l } = rgbAHsl(pixeles[i * 3], pixeles[i * 3 + 1], pixeles[i * 3 + 2]);
    const croma = (s / 100) * (1 - Math.abs((2 * l) / 100 - 1));
    luz += l;
    if (croma === 0) continue;
    const angulo = (h * Math.PI) / 180;
    x += Math.cos(angulo) * croma;
    y += Math.sin(angulo) * croma;
    saturacion += s * croma;
    pesoTotal += croma;
  }

  if (n === 0) return { h: 0, s: 0, l: 0 };
  if (pesoTotal === 0) return { h: 0, s: 0, l: Math.round(luz / n) };
  const h = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return { h: Math.round(h) % 360, s: Math.round(saturacion / pesoTotal), l: Math.round(luz / n) };
}

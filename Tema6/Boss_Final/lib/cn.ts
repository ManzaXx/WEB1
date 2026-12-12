/** Une clases condicionales sin dejar espacios dobles ni «false» sueltos. */
export function cn(...clases: Array<string | false | null | undefined>): string {
  return clases.filter(Boolean).join(" ");
}

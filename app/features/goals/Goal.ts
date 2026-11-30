export type Goal = {
  id: string;
  name: string;
  target: number;
  current: number;
};

const brl = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1234.5 -> "1.234,50" */
export const formatMoney = (value: number) => brl.format(value);

/** "1.234,50" | "1234,5" | "1234.5" -> 1234.5 (retorna 0 se inválido) */
export function parseMoney(raw: string): number {
  const text = raw.trim();
  if (!text) return 0;
  const normalized = text.includes(",")
    ? text.replace(/\./g, "").replace(",", ".")
    : text;
  const n = Number(normalized);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

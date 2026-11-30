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

export const formatMoney = (value: number) => brl.format(value);

export function parseMoney(raw: string): number {
  const text = raw.trim();
  if (!text) return 0;
  const normalized = text.includes(",")
    ? text.replace(/\./g, "").replace(",", ".")
    : text;
  const n = Number(normalized);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

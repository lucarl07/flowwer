export type Centavos = number & { readonly __brand: 'Centavos' }
export type Reais = number & { readonly __brand: 'Reais' }

/**
 * Aceita os métodos padrões de {@link Intl.NumberFormat}, e é instanciado
 * somente uma vez para evitar custos de performance.
 */
const reaisFormatter = new Intl.NumberFormat("pt-BR", { 
  style: 'currency', 
  currency: 'BRL' 
})

/**
 * Realiza a conversão de uma quantidade numérica para o tipo Reais, que 
 * representa o real brasileiro (BRL).
 *
 * @param amount 
 * A quantidade de dinheiro a ser convertida.
 *
 * @throws {RangeError} se o valor não for finito.
 */
export const toReais = (amount: number): Reais => {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Valor monetário inválido: ${amount}`)
  }
  return amount as Reais
}

/**
 * Converte Reais para Centavos (inteiro).
 *
 * @param reais 
 * A quantidade de Reais a ser convertida.
 */
export const toCentavos = (reais: Reais): Centavos => {
  return Math.round(Number((reais * 100).toPrecision(15))) as Centavos
}

/**
 * Converte Centavos para Reais (possivelmente decimal).
 *
 * @param centavos 
 * A quantidade de Centavos a ser convertida.
 */
export const fromCentavos = (centavos: Centavos): Reais => {
  return (centavos / 100) as Reais
}

/**
 * Formata Reais como string localizada.
 * 
 * @param reais
 * O valor a ser exposto de maneira formatada
 *
 * @example 11.59 -> "R$ 11,59"
 */
export const formatCurrency = (reais: Reais): string => {
  return reaisFormatter.format(reais)
}

/**
 * Converte o texto digitado pelo usuário em Reais, ou null se for inválido.
 *
 * Aceita o formato pt-BR, com ou sem "R$": "1.234,56", "R$ 1.234,56", "1234,56", "12", "-5,90".
 * Também aceita ponto decimal com 1–2 casas ("12.5", "1234.56").
 * Atenção: "1.234" é lido como mil duzentos e trinta e quatro (ponto = milhar).
 */
export const parseCurrency = (input: string): Reais | null => {
  const text = input.replace(/R\$/gi, '').replace(/\s/g, '') // \s inclui o espaço não separável do Intl

  const isPtBR = /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(text)
  const isDotDecimal = /^-?\d+\.\d{1,2}$/.test(text)

  if (!isPtBR && !isDotDecimal) return null

  const normalized = isPtBR ? text.replace(/\./g, '').replace(',', '.') : text
  return toReais(Number(normalized))
}


import { describe, expect, it } from 'vitest'
import {
  formatCurrency,
  fromCentavos,
  parseCurrency,
  toCentavos,
  toReais,
} from '~/utils/money'

// O Intl usa espaço não separável (U+00A0) após "R$"
const normalizeSpaces = (s: string) => s.replace(/\u00A0/g, ' ')

describe('toReais', () => {
  it('converte números finitos', () => {
    expect(toReais(11.59)).toBe(11.59)
  })

  it.each([NaN, Infinity, -Infinity])('rejeita %s', (value) => {
    expect(() => toReais(value)).toThrow(RangeError)
  })
})

describe('toCentavos / fromCentavos', () => {
  it('converte valores simples', () => {
    expect(toCentavos(toReais(11.59))).toBe(1159)
    expect(fromCentavos(toCentavos(toReais(11.59)))).toBe(11.59)
  })

  it('evita erros de ponto flutuante', () => {
    expect(toCentavos(toReais(1.005))).toBe(101)
    expect(toCentavos(toReais(0.1 + 0.2))).toBe(30)
  })

  it('lida com zero e negativos', () => {
    expect(toCentavos(toReais(0))).toBe(0)
    expect(toCentavos(toReais(-5.9))).toBe(-590)
  })
})

describe('formatCurrency', () => {
  it('formata em pt-BR', () => {
    expect(normalizeSpaces(formatCurrency(toReais(11.59)))).toBe('R$ 11,59')
    expect(normalizeSpaces(formatCurrency(toReais(1234.5)))).toBe('R$ 1.234,50')
  })
})

describe('parseCurrency', () => {
  it.each([
    ['12', 12],
    ['12,5', 12.5],
    ['1234,56', 1234.56],
    ['1.234,56', 1234.56],
    ['1.234.567,89', 1234567.89],
    ['R$ 1.234,56', 1234.56],
    ['  R$1.234,56  ', 1234.56],
    ['12.5', 12.5],
    ['1234.56', 1234.56],
    ['1.234', 1234], // ponto como milhar
    ['-5,90', -5.9],
  ])('aceita "%s"', (input, expected) => {
    expect(parseCurrency(input)).toBe(expected)
  })

  it.each([
    '',
    '   ',
    'abc',
    '12,345', // 3 casas decimais
    '1,234.56', // formato en-US
    '12,3,4',
    '1..234',
    '1.23',  // ambíguo? não: é decimal com 2 casas, ver teste abaixo
  ].filter((s) => s !== '1.23'))('rejeita "%s"', (input) => {
    expect(parseCurrency(input)).toBeNull()
  })

  it('lê "1.23" como decimal', () => {
    expect(parseCurrency('1.23')).toBe(1.23)
  })

  it('faz round-trip com formatCurrency', () => {
    const value = toReais(1234.56)
    expect(parseCurrency(formatCurrency(value))).toBe(1234.56)
  })
})

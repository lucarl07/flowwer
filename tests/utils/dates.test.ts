import { describe, expect, it } from 'vitest'
import {
  formatDate,
  formatDateLong,
  formatDateTime,
  formatMonthYear,
  getMonthRange,
  parseISODate,
  parseTimestamp,
  toISODate,
} from '~/utils/dates'

// new Date(ano, mês0, dia) cria a data no fuso local, então os testes não dependem do TZ da máquina
const nov30 = new Date(2026, 10, 30)

describe('parseISODate', () => {
  it('lê como data local, sem voltar um dia', () => {
    const date = parseISODate('2026-11-30')
    expect(date).not.toBeNull()
    expect(date!.getFullYear()).toBe(2026)
    expect(date!.getMonth()).toBe(10)
    expect(date!.getDate()).toBe(30)
    expect(date!.getHours()).toBe(0)
  })

  it.each([
    '',
    'abc',
    '30/11/2026',
    '2026-02-31',
    '2026-13-01',
    '2026-11-30T12:00:00Z', // timestamp não é data de movimentação
  ])('retorna null para "%s"', (input) => {
    expect(parseISODate(input)).toBeNull()
  })
})

describe('parseTimestamp', () => {
  it('preserva o instante (UTC)', () => {
    const date = parseTimestamp('2026-11-30T12:00:00Z')
    expect(date!.toISOString()).toBe('2026-11-30T12:00:00.000Z')
  })

  it('aceita offset explícito', () => {
    const date = parseTimestamp('2026-11-30T09:00:00-03:00')
    expect(date!.toISOString()).toBe('2026-11-30T12:00:00.000Z')
  })

  it.each(['', 'abc', '2026-11-30', '2026-11-30Tabc'])(
    'retorna null para "%s"',
    (input) => {
      expect(parseTimestamp(input)).toBeNull()
    },
  )
})

describe('formatDateTime', () => {
  it('formata data e hora locais', () => {
    expect(formatDateTime(new Date(2026, 10, 30, 21, 7))).toBe('30/11/2026 às 21:07')
  })
})

describe('toISODate', () => {
  it('formata como yyyy-MM-dd', () => {
    expect(toISODate(nov30)).toBe('2026-11-30')
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('faz round-trip com parseDate', () => {
    expect(toISODate(parseISODate('2026-11-30')!)).toBe('2026-11-30')
  })

  it('lança RangeError para Date inválido', () => {
    expect(() => toISODate(new Date('invalid'))).toThrow(RangeError)
  })
})

describe('formatadores', () => {
  it('formatDate', () => {
    expect(formatDate(nov30)).toBe('30/11/2026')
    expect(formatDate(new Date(2026, 0, 5))).toBe('05/01/2026')
  })

  it('formatDateLong', () => {
    expect(formatDateLong(nov30)).toBe('30 de novembro de 2026')
    expect(formatDateLong(new Date(2026, 2, 1))).toBe('1 de março de 2026')
  })

  it('formatMonthYear', () => {
    expect(formatMonthYear(nov30)).toBe('novembro de 2026')
  })
})

describe('getMonthRange', () => {
  it('retorna o primeiro e o último instante do mês', () => {
    const { start, end } = getMonthRange(new Date(2026, 10, 15))
    expect(toISODate(start)).toBe('2026-11-01')
    expect(toISODate(end)).toBe('2026-11-30')
    expect(end.getHours()).toBe(23)
    expect(end.getMinutes()).toBe(59)
  })

  it('lida com fevereiro de ano bissexto', () => {
    const { end } = getMonthRange(new Date(2028, 1, 10))
    expect(toISODate(end)).toBe('2028-02-29')
  })
})

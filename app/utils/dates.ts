import { endOfMonth, format, isValid, parseISO, startOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** Data no formato "yyyy-MM-dd", usado em <input type="date"> e na API. */
export type ISODate = string & { readonly __brand: 'ISODate' }

/** Timestamp ISO completo, usado em createdAt/updatedAt. Ex.: "2026-11-30T21:07:00Z" */
export type Timestamp = string & { readonly __brand: 'Timestamp' }

/**
 * Converte "yyyy-MM-dd" (data de movimentação) em Date local à meia-noite.
 * Estrito: qualquer outro formato retorna null.
 */
export const parseISODate = (input: ISODate | string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) return null
  const date = parseISO(input)
  return isValid(date) ? date : null
}

/**
 * Converte um timestamp ISO completo (criação/modificação) em Date.
 * O instante é preservado e exibido no fuso local.
 */
export const parseTimestamp = (input: Timestamp | string): Date | null => {
  if (!input.includes('T')) return null
  const date = parseISO(input)
  return isValid(date) ? date : null
}

/** Ex.: 30/11/2026 às 21:07 (no fuso local do usuário) */
export const formatDateTime = (date: Date): string => {
  return format(date, "dd/MM/yyyy 'às' HH:mm")
}

/**
 * Converte um Date em "yyyy-MM-dd" (data local).
 * @throws {RangeError} se o Date for inválido.
 */
export const toISODate = (date: Date): ISODate => {
  return format(date, 'yyyy-MM-dd') as ISODate
}

/** Ex.: 30/11/2026 */
export const formatDate = (date: Date): string => {
  return format(date, 'dd/MM/yyyy')
}

/** Ex.: 30 de novembro de 2026 */
export const formatDateLong = (date: Date): string => {
  return format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
}

/** Ex.: novembro de 2026 (útil para cabeçalhos de dashboard e filtros por mês) */
export const formatMonthYear = (date: Date): string => {
  return format(date, "MMMM 'de' yyyy", { locale: ptBR })
}

/** Primeiro e último instante do mês de `date`, para filtrar movimentações. */
export const getMonthRange = (date: Date): { start: Date; end: Date } => {
  return { start: startOfMonth(date), end: endOfMonth(date) }
}

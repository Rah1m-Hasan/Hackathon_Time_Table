/**
 * CSV serialisation. RFC 4180 quoting, CRLF line endings and a UTF-8 BOM so
 * Excel opens the file with the right encoding.
 */

export function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return ''
  const text = value instanceof Date ? value.toISOString() : String(value)
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCsvRow(values: unknown[]): string {
  return values.map(escapeCsvValue).join(',')
}

/** Build a CSV document from a header row and body rows. */
export function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [toCsvRow(headers), ...rows.map(toCsvRow)]
  return `﻿${lines.join('\r\n')}\r\n`
}

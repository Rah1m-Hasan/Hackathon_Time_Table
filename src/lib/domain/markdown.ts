/**
 * A deliberately small Markdown subset renderer.
 *
 * Notes are the user's own content, so the risk is XSS rather than missing
 * features. Everything is HTML-escaped first, and only a fixed set of inline
 * and block constructs is turned back into markup afterwards. No raw HTML is
 * ever emitted.
 *
 * Supported: `#`–`######` headings, `**bold**`, `*italic*`, `` `code` ``,
 * `> quote`, `- ` / `1. ` lists, `- [ ]` / `- [x]` checkboxes, `---` rules,
 * and `[label](url)` links (http/https only).
 */

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char])
}

function safeHref(url: string): string | null {
  const trimmed = url.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^mailto:/i.test(trimmed)) return trimmed
  return null
}

/** Inline markup, applied to already-escaped text. */
function renderInline(text: string): string {
  return (
    text
      // `code` first, so its contents are not re-processed.
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, url: string) => {
        const href = safeHref(url)
        if (!href) return match
        return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`
      })
  )
}

const LIST_ITEM = /^[-*]\s+\[([ xX])\]\s*(.*)$/
const BULLET_ITEM = /^[-*]\s+(.*)$/
const ORDERED_ITEM = /^\d+[.)]\s+(.*)$/
const HEADING = /^(#{1,6})\s+(.*)$/
const QUOTE = /^>\s?(.*)$/
const RULE = /^(-{3,}|\*{3,}|_{3,})$/

/** Render a Markdown subset to a safe HTML string. */
export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []

  let listType: 'ul' | 'ol' | null = null
  let inQuote = false

  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`)
      listType = null
    }
  }

  const closeQuote = () => {
    if (inQuote) {
      out.push('</blockquote>')
      inQuote = false
    }
  }

  const closeAll = () => {
    closeList()
    closeQuote()
  }

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '')
    const escaped = escapeHtml(line)

    if (!line.trim()) {
      closeAll()
      continue
    }

    if (RULE.test(line.trim())) {
      closeAll()
      out.push('<hr />')
      continue
    }

    const heading = HEADING.exec(line)
    if (heading) {
      closeAll()
      const level = heading[1].length
      out.push(`<h${level}>${renderInline(escapeHtml(heading[2]))}</h${level}>`)
      continue
    }

    const quote = QUOTE.exec(line)
    if (quote) {
      closeList()
      if (!inQuote) {
        out.push('<blockquote>')
        inQuote = true
      }
      out.push(`<p>${renderInline(escapeHtml(quote[1]))}</p>`)
      continue
    }
    closeQuote()

    const checkbox = LIST_ITEM.exec(line)
    if (checkbox) {
      if (listType !== 'ul') {
        closeList()
        out.push('<ul class="md-task">')
        listType = 'ul'
      }
      const checked = checkbox[1].toLowerCase() === 'x' ? ' checked' : ''
      out.push(
        `<li><input type="checkbox" disabled${checked} /><span>${renderInline(escapeHtml(checkbox[2]))}</span></li>`,
      )
      continue
    }

    const bullet = BULLET_ITEM.exec(line)
    if (bullet) {
      if (listType !== 'ul') {
        closeList()
        out.push('<ul>')
        listType = 'ul'
      }
      out.push(`<li>${renderInline(escapeHtml(bullet[1]))}</li>`)
      continue
    }

    const ordered = ORDERED_ITEM.exec(line)
    if (ordered) {
      if (listType !== 'ol') {
        closeList()
        out.push('<ol>')
        listType = 'ol'
      }
      out.push(`<li>${renderInline(escapeHtml(ordered[1]))}</li>`)
      continue
    }

    closeList()
    out.push(`<p>${renderInline(escaped)}</p>`)
  }

  closeAll()
  return out.join('\n')
}

/** A plain-text preview of the note, for list rows and tooltips. */
export function markdownToPlainText(source: string): string {
  return source
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+\[[ xX]\]\s*/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

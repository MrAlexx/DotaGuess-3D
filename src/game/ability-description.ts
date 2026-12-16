const unresolvedToken = /%[a-zA-Z0-9_]+%/

export function getAbilityHintText(description: string, kind: string): string {
  const cleanDescription = description.replace(/<br\s*\/?\s*>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim()
  if (!cleanDescription) return kind || 'Опис цієї здібності поки недоступний.'
  if (unresolvedToken.test(cleanDescription)) {
    return kind
      ? kind + '. Детальний опис тимчасово недоступний.'
      : 'Детальний опис цієї здібності тимчасово недоступний.'
  }
  return cleanDescription
}

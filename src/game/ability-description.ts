const unresolvedToken = /%[a-zA-Z0-9_]+%/

export function getAbilityHintText(description: string, kind: string): string {
  if (!description.trim()) return kind || 'Опис цієї здібності поки недоступний.'
  if (unresolvedToken.test(description)) {
    return kind
      ? kind + '. Детальний опис тимчасово недоступний.'
      : 'Детальний опис цієї здібності тимчасово недоступний.'
  }
  return description
}

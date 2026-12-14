import { describe, expect, it } from 'vitest'
import { getAbilityHintText } from './ability-description'

describe('ability hint descriptions', () => {
  it('keeps complete localized descriptions unchanged', () => {
    const text = 'Завдає шкоди ворогам у вибраній області.'
    expect(getAbilityHintText(text, 'Активна здібність')).toBe(text)
  })

  it('hides raw localization variables and uses the ability kind', () => {
    expect(getAbilityHintText('Триває %abilityduration% с.', 'Активна здібність'))
      .toBe('Активна здібність. Детальний опис тимчасово недоступний.')
  })

  it('handles missing descriptions safely', () => {
    expect(getAbilityHintText('', 'Пасивна здібність')).toBe('Пасивна здібність')
    expect(getAbilityHintText('  ', '')).toBe('Опис цієї здібності поки недоступний.')
  })
})

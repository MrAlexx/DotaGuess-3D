import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '../i18n'
import { useHeroSearchKeyboard } from '../game/useHeroSearchKeyboard'
import { createSeededRandom } from '../game/daily'
import { useUtcDateKey } from '../game/useUtcDateKey'
import { appendGuess, canOpenRound, createEmptyRound, replaceRoundAt } from '../game/round-engine'
import { readVersionedJson, writeVersionedJson, isDailyRoundMap } from '../game/persistence'
import { grantDailyModeRewards, loadProgression, saveProgression } from '../game/progression'
import { loadStats, recordGuess, saveStats } from '../game/statistics'
import { useAchievementSync } from '../game/useAchievementSync'
import itemData from '../data/items.json'
import archiveData from '../data/items-archive.json'
import { DotaGlyph } from './DotaGlyph'

type DotaItem = { id: number; name: string; displayName: string; localizedName: string; image: string; category: 'shop' | 'neutral' | 'special'; neutralTier: number | null; status?: string }
type ItemSnapshot = Pick<DotaItem, 'id' | 'name' | 'displayName' | 'image' | 'category' | 'neutralTier'>
type Round = { guesses: number[]; solved: boolean; failed?: boolean }
type DaySave = { rounds: Round[]; targets?: ItemSnapshot[] }
const genericRecipeImage = '/assets/recipe-item.png'
const activeItems = (itemData as { items: DotaItem[] }).items.filter(item => item.status !== 'archived' && item.image && item.displayName).map(item => item.name.startsWith('recipe_') ? { ...item, image: genericRecipeImage } : item)
const archivedItems = (archiveData as { items?: DotaItem[] }).items ?? []
const itemById = new Map([...activeItems, ...archivedItems].map(item => [item.id, item]))
const storageKey = 'dotaguess.potayna-lavka.v1'
function normalize(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim() }
function snapshot(item: DotaItem): ItemSnapshot { return { id: item.id, name: item.name, displayName: item.displayName, image: item.image, category: item.category, neutralTier: item.neutralTier } }
function makeTargets(day: string): ItemSnapshot[] {
  const random = createSeededRandom(day + '|dotaguess-secret-shop-v1')
  const pool = [...activeItems]
  const targets: ItemSnapshot[] = []
  while (targets.length < 3 && pool.length) {
    const index = Math.floor(random() * pool.length)
    targets.push(snapshot(pool.splice(index, 1)[0]))
  }
  return targets
}
export default function SecretShopMode() {
  const { t } = useTranslation()
  const today = useUtcDateKey()
  const [saved, setSaved] = useState<Record<string, DaySave>>(() => readVersionedJson(storageKey, { version: 1, fallback: {}, validate: isDailyRoundMap, migrations: { 0: value => value } }))
  const [progression, setProgression] = useState(() => loadProgression())
  const [stats, setStats] = useState(() => loadStats())
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [winDismissed, setWinDismissed] = useState(false)
  const rounds = saved[today]?.rounds ?? [createEmptyRound<number>(), createEmptyRound<number>(), createEmptyRound<number>()]
  const targets = (saved[today]?.targets?.length === 3 ? saved[today].targets : makeTargets(today)).map(item => item.name.startsWith('recipe_') ? { ...item, image: genericRecipeImage } : item)
  const record = rounds[roundIndex] ?? createEmptyRound<number>()
  const target = targets[roundIndex]
  const suggestions = useMemo(() => {
    const q = normalize(query)
    if (!q || record.solved) return []
    return activeItems.filter(item => !record.guesses.includes(item.id) && normalize(item.displayName).startsWith(q)).slice(0, 8)
  }, [query, record.guesses, record.solved])
  const { activeIndex, setActiveIndex, onKeyDown } = useHeroSearchKeyboard(suggestions, item => submit(item), () => { setQuery('') })
  const completed = rounds.filter(round => round.solved).length
  const guesses = record.guesses.map(id => itemById.get(id)).filter((item): item is DotaItem => Boolean(item))
  useEffect(() => { if (!saved[today]?.targets || saved[today].targets.length !== 3) setSaved(current => ({ ...current, [today]: { rounds: current[today]?.rounds ?? [createEmptyRound<number>(), createEmptyRound<number>(), createEmptyRound<number>()], targets } })) }, [today, saved, targets])
  useEffect(() => { writeVersionedJson(storageKey, saved, 1) }, [saved])
  useEffect(() => { saveProgression(progression) }, [progression])
  useEffect(() => { saveStats(stats) }, [stats])
  useAchievementSync(stats, progression, setProgression)
  function submit(item?: DotaItem) {
    if (!item || !target || record.solved || record.guesses.includes(item.id)) return
    const correct = item.id === target.id
    const nextRound = appendGuess(record, item.id, correct)
    if (!nextRound) return
    const timestamp = new Date().toISOString()
    setStats(current => recordGuess(current, { id: 'items:' + today + ':' + roundIndex + ':' + (record.guesses.length + 1), mode: 'items', date: today, roundIndex, guessIndex: record.guesses.length + 1, correct, timestamp }))
    const previousRounds = [0, 1, 2].map(index => rounds[index] ?? createEmptyRound<number>())
    const nextRounds = replaceRoundAt(previousRounds, roundIndex, nextRound)
    setProgression(current => grantDailyModeRewards(current, 'items', today, previousRounds, nextRounds))
    setSaved(current => {
      const currentRounds = [0, 1, 2].map(index => current[today]?.rounds[index] ?? createEmptyRound<number>())
      return { ...current, [today]: { rounds: replaceRoundAt(currentRounds, roundIndex, nextRound), targets } }
    })
    setQuery(''); setActiveIndex(0)
  }
  function switchRound(index: number) {
    if (!canOpenRound(rounds, index)) return
    setRoundIndex(index); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  if (!target) return <div className="secret-shop-page ability-page app-shell"><h1>{t('Потайна лавка')}</h1><p>{t('Не вдалося підготувати сьогоднішні предмети.')}</p></div>
  return <div className="secret-shop-page ability-page app-shell">
    <header className="ability-heading daily-heading"><div><span className="panel-kicker">DOTA 2 · THE SECRET SHOP</span><h1>{t('Потайна')} <em>{t('лавка.')}</em></h1><p>{t('Упізнай предмет за іконкою. Жодних підказок — лише твої знання Доти.')}</p></div><div className="ability-score"><strong>{completed}/3</strong><span>{t('ПРЕДМЕТІВ ЗНАЙДЕНО')}</span></div></header>
    <div className="ability-tabs round-selector" role="tablist" aria-label={t('Щоденні предмети')}>
      {rounds.map((round, index) => <button key={index} type="button" role="tab" aria-selected={roundIndex === index} className={'round-tab ' + (roundIndex === index ? 'active ' : '') + (round.solved ? 'solved' : '')} disabled={index > 0 && !rounds.slice(0, index).every(item => item.solved)} onClick={() => switchRound(index)}><span>{round.solved ? '✓' : '0' + (index + 1)}</span><b>{t('Предмет')} {index + 1}</b><small>{round.solved ? t('ВІДГАДАНО') : round.guesses.length + ' ' + t('СПРОБ')}</small></button>)}
    </div>
    <section className="ability-game-panel game-panel">
      <div className="ability-panel-title"><div><span className="panel-kicker">{t('ТАЄМНИЙ ТОВАР')} · {roundIndex + 1} / 3</span><h2>{t('Що сьогодні на полиці?')}</h2><p>{t('Роздивись іконку та введи точну назву предмета.')}</p></div><div className="ability-rune"><DotaGlyph kind="ability" size={36}/></div></div>
      <div className="secret-shop-clue"><div className="secret-shop-icon-frame"><span className="ability-slot-label">DOTA 2 ITEM</span><img src={target.image} alt={t('ЗАГАДАНИЙ ПРЕДМЕТ DOTA 2') } /></div><div className="secret-shop-clue-copy"><span>{t('ПРЕДМЕТ ЗАГАДАНО')}</span><b>{record.solved ? target.displayName : t('Невідомий артефакт')}</b><small>{record.solved ? t('Предмет розпізнано. Гарна робота!') : t('Визнач предмет лише за його іконкою.')}</small></div></div>
      {!record.solved && <div className="ability-search"><label htmlFor="secret-shop-search">{t('НАЗВА ПРЕДМЕТА')}</label><div className="ability-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="secret-shop-search" value={query} onChange={event => { setQuery(event.target.value); setActiveIndex(0) }} onKeyDown={onKeyDown} placeholder={t('Почни вводити назву предмета…')} autoComplete="off" aria-autocomplete="list" aria-controls="secret-shop-suggestions" aria-activedescendant={suggestions[activeIndex] ? 'secret-shop-option-' + suggestions[activeIndex].id : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/></div>
        {query && suggestions.length > 0 && <div className="ability-suggestions" id="secret-shop-suggestions" role="listbox">{suggestions.map((item, index) => <button type="button" key={item.id} id={'secret-shop-option-' + item.id} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => submit(item)}><img src={item.image} alt=""/><span>{item.displayName}</span></button>)}</div>}
        {query && suggestions.length === 0 && <div className="no-results">{t('Не знайдено предмета, що починається з')} «{query}».</div>}
      </div>}
      <div className="ability-attempts"><span>{t('СПРОБИ')}</span><small>{record.guesses.length} {t('використано · без обмежень')}</small></div>
      {record.solved && !winDismissed && <div className="secret-shop-success"><DotaGlyph kind="check" size={24}/><div><b>{target.displayName}</b><span>{t('Предмет відгадано за')} {record.guesses.length} {t(record.guesses.length === 1 ? 'спробу' : 'спроб')}.</span></div>{roundIndex < 2 && <button type="button" onClick={() => switchRound(roundIndex + 1)}>{t('Наступний предмет')} <DotaGlyph kind="arrow" size={17} framed={false}/></button>}</div>}
    </section>
    {guesses.length > 0 && <section className="ability-history"><div className="panel-kicker">{t('ІСТОРІЯ СПРОБ')}</div><div>{guesses.map((item, index) => <div key={item.id} className={item.id === target.id ? 'ability-guess-correct' : 'ability-guess-wrong'}><span>{String(index + 1).padStart(2, '0')}</span><img src={item.image} alt=""/><b>{item.displayName}</b><small>{item.id === target.id ? t('ПРАВИЛЬНО') : t('НЕВІРНО')}</small></div>)}</div></section>}
    <section className="ability-rules"><span className="panel-kicker">{t('ПРАВИЛА')}</span><h2>{t('Уважність — твоя єдина підказка.')}</h2><div><p><b>{t('3 предмети щодня')}</b><span>{t('Щоденне випробування оновлюється за UTC.')}</span></p><p><b>{t('Без ліміту спроб')}</b><span>{t('Можеш пробувати, доки не знайдеш правильну назву.')}</span></p><p><b>{t('Пошук за першою літерою')}</b><span>{t('Список підказує назви, коли починаєш вводити відповідь.')}</span></p><p><b>{t('Усі предмети Dota 2')}</b><span>{t('Звичайні, нейтральні та спеціальні предмети в одному каталозі.')}</span></p></div></section>
    <footer className="ability-source">{t('КАТАЛОГ:')} {activeItems.length} {t('АКТИВНИХ ПРЕДМЕТІВ')} · {t('ДЖЕРЕЛО: ОФІЦІЙНИЙ СПИСОК DOTA 2')}</footer>
  </div>
}

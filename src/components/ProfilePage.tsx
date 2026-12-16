import { useEffect, useMemo, useRef, useState } from 'react'
import { DotaGlyph } from './DotaGlyph'
import { useTranslation } from '../i18n'
import { loadAchievements } from '../game/achievements'
import { getLevelProgress, getTotalXp, loadProgression } from '../game/progression'
import { getStatsSummary, loadStats } from '../game/statistics'

type PlayerProfile = { name: string; selectedTitleId?: string; equippedFrameId?: string; equippedEmblemId?: string; equippedDecorationIds?: string[]; avatar?: string }
const PROFILE_KEY = 'dotaguess.profile.v1'
const AVATARS = [
  { id: 'axe', name: 'Axe', src: '/assets/loading-screens-full/artgerm_axe/full.webp' },
  { id: 'antimage', name: 'Anti-Mage', src: '/assets/loading-screens-full/anti_mage_dragon_fury_loading_screen/full.webp' },
  { id: 'crystal-maiden', name: 'Crystal Maiden', src: '/assets/loading-screens-full/crystalline_comet_loading_screen/full.webp' },
  { id: 'drow', name: 'Drow Ranger', src: '/assets/loading-screens-full/drow_runic_archer_ls/full.webp' },
  { id: 'invoker', name: 'Invoker', src: '/assets/loading-screens-full/artgerm_invoker/full.webp' },
  { id: 'pudge', name: 'Pudge', src: '/assets/loading-screens-full/arlekino_pudge_ls/full.webp' },
  { id: 'queen-of-pain', name: 'Queen of Pain', src: '/assets/loading-screens-full/envisioning_queen_of_pain_loading_screen/full.webp' },
  { id: 'ursa', name: 'Ursa', src: '/assets/loading-screens-full/circus_ursa_ls/full.webp' },
] as const
function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (raw) {
      const value = JSON.parse(raw)
      if (typeof value.name === 'string' && value.name.trim()) return {
        name: value.name.slice(0, 24),
        ...(typeof value.selectedTitleId === 'string' ? { selectedTitleId: value.selectedTitleId } : {}),
        ...(typeof value.equippedFrameId === 'string' ? { equippedFrameId: value.equippedFrameId } : {}),
        ...(typeof value.equippedEmblemId === 'string' ? { equippedEmblemId: value.equippedEmblemId } : {}),
        ...(Array.isArray(value.equippedDecorationIds) ? { equippedDecorationIds: value.equippedDecorationIds.filter((id: unknown): id is string => typeof id === 'string').slice(0, 12) } : {}),
        ...(typeof value.avatar === 'string' && (value.avatar.startsWith('data:image/') || AVATARS.some(item => item.id === value.avatar)) ? { avatar: value.avatar } : {}),
      }
    }
  } catch { /* storage unavailable */ }
  return { name: 'Мандрівник' }
}
function persistProfile(profile: PlayerProfile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    window.dispatchEvent(new CustomEvent('dotaguess:profile-updated', { detail: profile }))
    return true
  } catch { return false }
}
const englishRewards: Record<string, string> = { 'arena-frame': 'Arena Frame', 'hunter-title': 'Hunter Instinct', 'veteran-emblem': 'Veteran Emblem', 'completion-decoration': 'Five Seals', 'lore-title': 'Living Library', 'comeback-emblem': 'Unbroken Emblem' }
const modes = [['classic', 'Дедукція'], ['quotes', 'Цитати'], ['abilities', 'Здібності'], ['loading-screens', 'Арт героя'], ['items', 'Потайна лавка']] as const

export default function ProfilePage() {
  const { t, language } = useTranslation()
  const [profile, setProfile] = useState(loadProfile)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile.name)
  const [avatarError, setAvatarError] = useState('')
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false)
  const [revision, setRevision] = useState(0)
  useEffect(() => { const refresh = () => setRevision(value => value + 1); const events = ['dotaguess:stats-updated','dotaguess:progression-updated','dotaguess:achievements-updated']; events.forEach(name => window.addEventListener(name, refresh)); window.addEventListener('storage', refresh); return () => { events.forEach(name => window.removeEventListener(name, refresh)); window.removeEventListener('storage', refresh) } }, [])
  const uploadRef = useRef<HTMLInputElement>(null)
  const data = useMemo(() => {
    const progression = loadProgression()
    const xp = getTotalXp(progression)
    const level = getLevelProgress(xp)
    const summary = getStatsSummary(loadStats())
    const achievements = loadAchievements()
    const rewards = achievements.rewardGrants.map(entry => entry.reward).filter(reward => reward.type !== 'xp')
    const titles = rewards.filter(reward => reward.type === 'title')
    return { xp, level, summary, unlocked: Object.keys(achievements.unlocked).length, rewards: [...new Map(rewards.map(reward => [reward.id, reward])).values()], titles: [...new Map(titles.map(reward => [reward.id, reward])).values()] }
  }, [revision])
  function updateProfile(next: PlayerProfile) { setProfile(next); persistProfile(next) }
  function saveName() {
    const name = draft.trim().slice(0, 24) || 'Мандрівник'
    updateProfile({ ...profile, name })
    setDraft(name)
    setEditing(false)
  }
  async function uploadAvatar(file?: File) {
    setAvatarError('')
    if (!file) return
    if (file.type !== 'image/png') { setAvatarError(t('Підтримується лише PNG.')); return }
    if (file.size > 5 * 1024 * 1024) { setAvatarError(t('Файл завеликий. Максимум — 5 МБ.')); return }
    try {
      const source = await new Promise<HTMLImageElement>((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('read'))
        reader.onload = () => {
          const img = new Image()
          img.onload = () => resolve(img)
          img.onerror = () => reject(new Error('image'))
          img.src = String(reader.result)
        }
        reader.readAsDataURL(file)
      })
      const size = 320
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('canvas')
      const crop = Math.min(source.width, source.height)
      ctx.drawImage(source, (source.width - crop) / 2, (source.height - crop) / 2, crop, crop, 0, 0, size, size)
      const avatar = canvas.toDataURL('image/webp', 0.84)
      updateProfile({ ...profile, avatar })
      setAvatarPickerOpen(false)
    } catch { setAvatarError(t('Не вдалося обробити зображення. Спробуй інший PNG.')) }
    if (uploadRef.current) uploadRef.current.value = ''
  }
  const nextXp = data.level.requiredXp === null ? 0 : data.level.requiredXp - data.level.progressXp
  const selectedTitle = data.titles.find(reward => reward.id === profile.selectedTitleId)
  const frames = data.rewards.filter(reward => reward.type === 'profile-frame')
  const emblems = data.rewards.filter(reward => reward.type === 'emblem')
  const decorations = data.rewards.filter(reward => reward.type === 'decoration')
  const equippedFrame = frames.find(reward => reward.id === profile.equippedFrameId)
  const hasProfileFrame = Boolean(equippedFrame)
  const avatarPreset = AVATARS.find(item => item.id === profile.avatar)
  const avatarSrc = profile.avatar?.startsWith('data:image/') ? profile.avatar : avatarPreset?.src
  function chooseTitle(id: string) { updateProfile({ ...profile, selectedTitleId: id || undefined }) }
  function toggleDecoration(id: string) { const current = profile.equippedDecorationIds ?? []; updateProfile({ ...profile, equippedDecorationIds: current.includes(id) ? current.filter(value => value !== id) : [...current, id] }) }
  function chooseAvatar(id?: string) { setAvatarError(''); updateProfile({ ...profile, avatar: id }); setAvatarPickerOpen(false) }
  return <section className="dg-library-page dg-profile-page">
    <div className="dg-page-heading"><div><span className="dg-eyebrow"><DotaGlyph kind="shield" size={16}/> {t('ОСОБИСТИЙ ПРОФІЛЬ')}</span><h1>{t('Профіль гравця')}</h1><p>{t('Твоя історія, досягнення та шлях до наступного рівня.')}</p></div><div className="dg-profile-level-seal"><span>{t('РІВЕНЬ')}</span><strong>{data.level.level}</strong></div></div>
    <section className="dg-profile-identity">
      <div className={hasProfileFrame ? 'dg-profile-avatar has-frame' : 'dg-profile-avatar'}>{avatarSrc ? <img src={avatarSrc} alt={t('Аватар гравця')}/> : <DotaGlyph kind="sigil" size={58}/>}<i/></div>
      <div className="dg-profile-name-block"><span className="dg-eyebrow">{selectedTitle ? (language === 'en' ? (englishRewards[selectedTitle.id] ?? selectedTitle.name) : selectedTitle.name) : t('МАНДРІВНИК АРЕНИ')}</span>{editing ? <div className="dg-name-editor"><input autoFocus maxLength={24} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') { setDraft(profile.name); setEditing(false) } }}/><button onClick={saveName}>{t('Зберегти')}</button></div> : <h2>{language === 'en' && profile.name === 'Мандрівник' ? 'Wanderer' : profile.name}</h2>}<button className="dg-edit-name" onClick={() => { setDraft(profile.name); setEditing(true) }}>{t('Змінити ім’я')}</button><button type="button" className="dg-edit-name dg-avatar-picker-toggle" aria-expanded={avatarPickerOpen} onClick={() => setAvatarPickerOpen(open => !open)}>{avatarPickerOpen ? t('Закрити вибір аватара') : t('Обрати аватар')}</button>{data.titles.length > 0 && <label className="dg-title-select"><span>{t('ОБРАНИЙ ТИТУЛ')}</span><select value={profile.selectedTitleId ?? ''} onChange={event => chooseTitle(event.target.value)}><option value="">{t('Без титулу')}</option>{data.titles.map(reward => <option key={reward.id} value={reward.id}>{language === 'en' ? (englishRewards[reward.id] ?? reward.name) : reward.name}</option>)}</select></label>}
      {frames.length > 0 && <label className="dg-title-select"><span>{t('РАМКА ПРОФІЛЮ')}</span><select value={profile.equippedFrameId ?? ''} onChange={event => updateProfile({ ...profile, equippedFrameId: event.target.value || undefined })}><option value="">{t('Без рамки')}</option>{frames.map(reward => <option key={reward.id} value={reward.id}>{reward.name}</option>)}</select></label>}{emblems.length > 0 && <label className="dg-title-select"><span>{t('ЕМБЛЕМА ПРОФІЛЮ')}</span><select value={profile.equippedEmblemId ?? ''} onChange={event => updateProfile({ ...profile, equippedEmblemId: event.target.value || undefined })}><option value="">{t('Без емблеми')}</option>{emblems.map(reward => <option key={reward.id} value={reward.id}>{reward.name}</option>)}</select></label>}{decorations.length > 0 && <div className="dg-title-select"><span>{t('ДЕКОРАЦІЇ ПРОФІЛЮ')}</span>{decorations.map(reward => <label key={reward.id}><input type="checkbox" checked={(profile.equippedDecorationIds ?? []).includes(reward.id)} onChange={() => toggleDecoration(reward.id)}/>{reward.name}</label>)}</div>}</div>
      {(profile.equippedEmblemId || (profile.equippedDecorationIds ?? []).length > 0) && <div className="dg-equipped-cosmetics">{emblems.filter(reward => reward.id === profile.equippedEmblemId).map(reward => <span key={reward.id} className="dg-equipped-emblem"><DotaGlyph kind="shield" size={15}/> {reward.name}</span>)}{decorations.filter(reward => (profile.equippedDecorationIds ?? []).includes(reward.id)).map(reward => <span key={reward.id} className="dg-equipped-decoration"><DotaGlyph kind="spark" size={15}/> {reward.name}</span>)}</div>}<div className="dg-profile-total-xp"><strong>{data.xp.toLocaleString('uk-UA')}</strong><span>XP · {t('ЗАГАЛЬНИЙ ДОСВІД')}</span></div>
    </section>
    {avatarPickerOpen && <section className="dg-avatar-customizer">
      <div className="dg-avatar-customizer-heading"><div><span className="dg-eyebrow">{t('ТВОЯ ІДЕНТИЧНІСТЬ')}</span><h2>{t('Зображення профілю')}</h2><p>{t('Обери героя з колекції або завантаж власний PNG.')}</p></div><button type="button" className="dg-avatar-upload" onClick={() => uploadRef.current?.click()}><DotaGlyph kind="spark" size={16}/>{t('Завантажити PNG')}</button><input ref={uploadRef} type="file" accept="image/png,.png" hidden onChange={event => void uploadAvatar(event.target.files?.[0])}/></div>
      <div className="dg-avatar-presets">{AVATARS.map(item => <button type="button" key={item.id} className={profile.avatar === item.id ? 'selected' : ''} onClick={() => chooseAvatar(item.id)} aria-pressed={profile.avatar === item.id} title={item.name}><img src={item.src} alt=""/><span>{item.name}</span></button>)}</div>
      <div className="dg-avatar-customizer-foot"><span>{t('PNG до 5 МБ · зображення автоматично обрізається до квадратного аватара.')}</span><button type="button" onClick={() => chooseAvatar(undefined)}>{t('Скинути аватар')}</button></div>
      {avatarError && <p className="dg-avatar-error" role="alert">{avatarError}</p>}
    </section>}
    <section className="dg-level-panel"><div className="dg-level-panel-heading"><div><span className="dg-eyebrow">{t('ПРОГРЕС РІВНЯ')}</span><h2>{language === 'en' ? 'Level' : 'Рівень'} {data.level.level}</h2></div><span>{data.level.progressXp} / {data.level.requiredXp} XP</span></div><div className="dg-level-track"><i style={{ width: `${data.level.progress * 100}%` }}/></div><div className="dg-level-foot"><span>{t('До наступного рівня')}: <b>{nextXp} XP</b></span><span>{language === 'en' ? 'Level' : 'Рівень'} {data.level.level + 1}</span></div></section>
    <div className="dg-profile-stats"><article><DotaGlyph kind="swords"/><strong>{data.summary.gamesPlayed}</strong><span>{t('ЗІГРАНО РАУНДІВ')}</span></article><article><DotaGlyph kind="trophy"/><strong>{data.summary.roundsSolved}</strong><span>{t('ПЕРЕМОГ')}</span></article><article><DotaGlyph kind="spark"/><strong>{data.summary.accuracy}%</strong><span>{t('ТОЧНІСТЬ')}</span></article><article><DotaGlyph kind="flame"/><strong>{data.summary.bestWinStreak}</strong><span>{t('НАЙКРАЩА СЕРІЯ')}</span></article></div>
    <section className="dg-profile-section"><div className="dg-achievement-toolbar"><div><span className="dg-eyebrow">{t('АКТИВНІСТЬ')}</span><h2>{t('Статистика режимів')}</h2></div></div><div className="dg-mode-stats">{modes.map(([id, label]) => { const stats = data.summary.byMode[id]; return <article key={id}><span>{t(label)}</span><b>{stats.roundsSolved}</b><small>{t('перемог')}</small><i><span style={{ width: `${stats.gamesPlayed ? stats.roundsSolved / stats.gamesPlayed * 100 : 0}%` }}/></i></article> })}</div></section>
    <section className="dg-profile-section"><div className="dg-achievement-toolbar"><div><span className="dg-eyebrow">{t('ТВОЇ ВІДЗНАКИ')}</span><h2>{t('Колекція')}</h2></div><div className="dg-collection-count"><b>{data.unlocked}</b> {t('відкрито')}</div></div><div className="dg-collection-grid"><article><DotaGlyph kind="trophy"/><b>{data.unlocked}</b><span>{t('Досягнення')}</span></article><article><DotaGlyph kind="shield"/><b>{data.rewards.filter(x => x.type === 'profile-frame').length}</b><span>{t('Рамки профілю')}</span></article><article><DotaGlyph kind="spark"/><b>{data.titles.length}</b><span>{t('Титули')}</span></article><article><DotaGlyph kind="cube"/><b>{data.rewards.length}</b><span>{t('Особливі нагороди')}</span></article></div>{data.titles.length > 0 && <div className="dg-profile-titles">{data.titles.map(reward => <span key={reward.id}>{language === 'en' ? (englishRewards[reward.id] ?? reward.name) : reward.name}</span>)}</div>}</section>
    <p className="dg-profile-storage"><DotaGlyph kind="shield" size={15}/> {t('Профіль і прогрес наразі зберігаються локально на цьому пристрої.')}</p>
  </section>
}

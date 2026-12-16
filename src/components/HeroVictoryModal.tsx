import { useState } from 'react'
import { useTranslation } from '../i18n'
import { createPortal } from 'react-dom'
import type { Hero } from '../types'
import { DotaGlyph } from './DotaGlyph'
import HeroModelView from './HeroModelView'

type Props = {
  hero: Hero
  modelId: string | null
  roundIndex: number
  attempts: number
  mode: string

  onContinue: () => void
  onShare?: () => void
  copied?: boolean
}

export default function HeroVictoryModal({ hero, modelId, roundIndex, attempts, onContinue, onShare, copied = false }: Props) {
  const { t } = useTranslation()
  const [modelSettled, setModelSettled] = useState(false)

  return createPortal(
    <div className="level-overlay unified-victory-overlay" role="dialog" aria-modal="true" aria-labelledby="unified-victory-title">
      <div className={'level-win-card unified-victory-card ' + (modelSettled ? 'victory-ready' : 'victory-loading')}>
        <div className="victory-spark victory-spark-one" />
        <div className="victory-spark victory-spark-two" />
        <div className="victory-burst" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
        <div className="level-win-glow" />
        <div className="level-win-medal"><DotaGlyph kind="trophy" size={48} /></div>
        <h2 id="unified-victory-title">{t(modelSettled ? 'Вітаємо!' : 'Перемога!')}</h2>
        <p className="level-win-subtitle">{t(modelSettled ? 'Ти правильно впізнав героя. Чудова робота!' : 'Готуємо твою 3D-нагороду…')}</p>
        <HeroModelView hero={hero} modelId={modelId} showHint={false} onSettled={() => setModelSettled(true)} />
        <div className="level-win-hero">
          <img src={hero.image} alt="" />
          <div><small>{t('ВІДГАДАНИЙ ГЕРОЙ')}</small><strong>{hero.name}</strong><span>{attempts} {t(attempts === 1 ? 'спроба' : attempts < 5 ? 'спроби' : 'спроб')}</span></div>
        </div>
        <div className="level-win-progress"><span className="done" /><span className={roundIndex >= 1 ? 'done' : ''} /><span className={roundIndex >= 2 ? 'done' : ''} /></div>
        <div className="level-win-progress-label">{roundIndex + 1} {t('з 3 раундів завершено')}</div>
        <button className="level-next-button" type="button" onClick={onContinue}>
          {roundIndex < 2 ? <>{t('Далі — раунд')} {roundIndex + 2} <span><DotaGlyph kind="arrow" size={18} framed={false} /></span></> : <>{t('Завершити щоденний квіз')} <DotaGlyph kind="check" size={17} framed={false} /></>}
        </button>
        {roundIndex === 2 && onShare && <button className="level-share-button" type="button" onClick={onShare}>{copied ? t('Скопійовано ✓') : t('Поділитися результатом')}</button>}
      </div>
      <div className={'victory-screen-effects ' + (modelSettled ? 'is-active' : '')} aria-hidden="true" />
    </div>,
    document.body,
  )
}

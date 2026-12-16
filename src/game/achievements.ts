import { grantXp, type ProgressionState } from './progression'
import { getStatsSummary, type StatsMode, type StatisticsState } from './statistics'
import { readVersionedJson, writeVersionedJson, type StorageLike } from './persistence'

export type AchievementCategory = 'first-steps' | 'mastery' | 'consistency' | 'versatility' | 'lore' | 'secret'
export type AchievementRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
export type AchievementReward =
  | { id: string; type: 'xp'; amount: number }
  | { id: string; type: 'profile-frame' | 'title' | 'emblem' | 'decoration' | 'collectible'; assetId: string; name: string }
export type AchievementMetric =
  | 'solvedRounds' | 'firstTryWins' | 'activeDays' | 'dailyModeCompletions'
  | 'fullyCompletedDays' | 'allModesWon' | 'classicWins' | 'quotesWins'
  | 'abilitiesWins' | 'loadingScreenWins' | 'itemsWins' | 'accuracy80Wins' | 'comebackWins'
  | 'loreCorrect' | 'dailyPlayStreak' | 'totalGuesses' | 'bestWinStreak' | 'totalAccuracy90Wins' | 'modeAccuracy80Wins' | 'totalAccuracy95Wins' | 'modeAccuracy90Wins' | 'comebackCount' | 'totalModeWins' | 'modeCompletionDays'
export type AchievementDefinition = {
  id: string; name: string; description: string; category: AchievementCategory
  rarity: AchievementRarity; metric: AchievementMetric; target: number
  hidden?: boolean; rewards: AchievementReward[]
}
export type AchievementUnlock = {
  id: string; unlockedAt: string; rewards: AchievementReward[]
}
export type AchievementState = {
  schemaVersion: 1
  catalogVersion: 1
  unlocked: Record<string, AchievementUnlock>
  rewardGrants: Array<{ id: string; achievementId: string; reward: AchievementReward; grantedAt: string }>
}
export type AchievementStorage = StorageLike
export type AchievementOverviewItem = {
  id: string; name: string; description: string; category: AchievementCategory
  rarity: AchievementRarity; progress: { current: number; target: number }; unlocked: boolean
  unlockedAt?: string; rewards: AchievementReward[]
}
export type AchievementOverview = {
  items: AchievementOverviewItem[]; hiddenCount: number; unlockedCount: number
  totalVisible: number; completionPercent: number
}
export const ACHIEVEMENTS_STORAGE_KEY = 'dotaguess.achievements.v1'

const xp = (id: string, amount: number): AchievementReward => ({ id, type: 'xp', amount })
const item = (id: string, type: 'profile-frame' | 'title' | 'emblem' | 'decoration' | 'collectible', assetId: string, name: string): AchievementReward => ({ id, type, assetId, name })

const BASE_ACHIEVEMENTS: readonly AchievementDefinition[] = [
  { id: 'first-blood', name: 'Перша кров', description: 'Уперше правильно відгадай героя.', category: 'first-steps', rarity: 'common', metric: 'solvedRounds', target: 1, rewards: [xp('first-blood-xp', 10)] },
  { id: 'ten-wins', name: 'Початківець', description: 'Розгадай 10 унікальних раундів.', category: 'first-steps', rarity: 'common', metric: 'solvedRounds', target: 10, rewards: [xp('ten-wins-xp', 15)] },
  { id: 'twenty-five-wins', name: 'Впевнена рука', description: 'Розгадай 25 унікальних раундів.', category: 'first-steps', rarity: 'uncommon', metric: 'solvedRounds', target: 25, rewards: [xp('twenty-five-wins-xp', 25)] },
  { id: 'fifty-wins', name: 'Досвідчений гравець', description: 'Розгадай 50 унікальних раундів.', category: 'first-steps', rarity: 'rare', metric: 'solvedRounds', target: 50, rewards: [xp('fifty-wins-xp', 40)] },
  { id: 'hundred-wins', name: 'Легенда арени', description: 'Розгадай 100 унікальних раундів.', category: 'first-steps', rarity: 'epic', metric: 'solvedRounds', target: 100, rewards: [xp('hundred-wins-xp', 75), item('arena-frame', 'profile-frame', 'frame-arena-legend', 'Рамка арени')] },
  { id: 'first-try', name: 'Без вагань', description: 'Відгадай героя з першої спроби.', category: 'mastery', rarity: 'uncommon', metric: 'firstTryWins', target: 1, rewards: [xp('first-try-xp', 15)] },
  { id: 'five-first-try', name: 'Снайпер', description: 'П’ять разів переможи з першої спроби.', category: 'mastery', rarity: 'rare', metric: 'firstTryWins', target: 5, rewards: [xp('five-first-try-xp', 35)] },
  { id: 'twenty-five-first-try', name: 'Інстинкт мисливця', description: 'Здобудь 25 перемог із першої спроби.', category: 'mastery', rarity: 'epic', metric: 'firstTryWins', target: 25, rewards: [xp('twenty-five-first-try-xp', 65), item('hunter-title', 'title', 'title-hunter-instinct', 'Інстинкт мисливця')] },
  { id: 'accuracy-80', name: 'Точність 80%', description: 'Досягни точності не менш як 80% після 25 спроб.', category: 'mastery', rarity: 'rare', metric: 'accuracy80Wins', target: 1, rewards: [xp('accuracy-80-xp', 35)] },
  { id: 'three-active-days', name: 'Повернення', description: 'Грай у три різні дні за UTC.', category: 'consistency', rarity: 'common', metric: 'activeDays', target: 3, rewards: [xp('three-active-days-xp', 10)] },
  { id: 'seven-active-days', name: 'Звичка перемагати', description: 'Грай у сім різних днів за UTC.', category: 'consistency', rarity: 'uncommon', metric: 'activeDays', target: 7, rewards: [xp('seven-active-days-xp', 25)] },
  { id: 'thirty-active-days', name: 'Відданість справі', description: 'Грай у 30 різних днів за UTC.', category: 'consistency', rarity: 'rare', metric: 'activeDays', target: 30, rewards: [xp('thirty-active-days-xp', 50)] },
  { id: 'hundred-active-days', name: 'Невтомний', description: 'Грай у 100 різних днів за UTC.', category: 'consistency', rarity: 'legendary', metric: 'activeDays', target: 100, rewards: [xp('hundred-active-days-xp', 100), item('veteran-emblem', 'emblem', 'emblem-veteran', 'Емблема ветерана')] },
  { id: 'daily-streak-three', name: 'Щоденний ритуал', description: 'Заверши всі три раунди одного режиму три дні поспіль за UTC.', category: 'consistency', rarity: 'rare', metric: 'dailyPlayStreak', target: 3, rewards: [xp('daily-streak-three-xp', 40)] },
  { id: 'all-modes', name: 'Універсал', description: 'Переможи хоча б в одному раунді кожного з п’яти режимів.', category: 'versatility', rarity: 'uncommon', metric: 'allModesWon', target: 5, rewards: [xp('all-modes-xp', 30)] },
  { id: 'full-day', name: 'Повний комплект', description: 'Заверши всі п’ять режимів протягом одного UTC-дня.', category: 'versatility', rarity: 'epic', metric: 'fullyCompletedDays', target: 1, rewards: [xp('full-day-xp', 60), item('completion-decoration', 'decoration', 'decoration-four-seals', 'П’ять печаток')] },
  { id: 'classic-specialist', name: 'Майстер дедукції', description: 'Здобудь 25 перемог у режимі «Дедукція».', category: 'versatility', rarity: 'rare', metric: 'classicWins', target: 25, rewards: [xp('classic-specialist-xp', 35)] },
  { id: 'quotes-specialist', name: 'Знавець голосів', description: 'Здобудь 25 перемог у режимі «Цитати».', category: 'versatility', rarity: 'rare', metric: 'quotesWins', target: 25, rewards: [xp('quotes-specialist-xp', 35)] },
  { id: 'abilities-specialist', name: 'Архітектор здібностей', description: 'Здобудь 25 перемог у режимі «Здібності».', category: 'versatility', rarity: 'rare', metric: 'abilitiesWins', target: 25, rewards: [xp('abilities-specialist-xp', 35)] },
  { id: 'secret-shop-specialist', name: 'Майстер потайної лавки', description: 'Здобудь 25 перемог у режимі «Потайна лавка».', category: 'versatility', rarity: 'rare', metric: 'itemsWins', target: 25, rewards: [xp('secret-shop-specialist-xp', 35)] },
  { id: 'art-specialist', name: 'Мистецтвознавець', description: 'Здобудь 25 перемог у режимі «Арт героя».', category: 'versatility', rarity: 'rare', metric: 'loadingScreenWins', target: 25, rewards: [xp('art-specialist-xp', 35)] },
  { id: 'lore-first', name: 'Хроніст', description: 'Відкрий перший факт у «Хроніках Доти».', category: 'lore', rarity: 'common', metric: 'loreCorrect', target: 1, rewards: [xp('lore-first-xp', 10)] },
  { id: 'lore-ten', name: 'Учень історії', description: 'Відкрий 10 різних фактів лору.', category: 'lore', rarity: 'uncommon', metric: 'loreCorrect', target: 10, rewards: [xp('lore-ten-xp', 20)] },
  { id: 'lore-fifty', name: 'Літописець', description: 'Відкрий 50 різних фактів лору.', category: 'lore', rarity: 'rare', metric: 'loreCorrect', target: 50, rewards: [xp('lore-fifty-xp', 45)] },
  { id: 'lore-hundred', name: 'Жива бібліотека', description: 'Відкрий 100 різних фактів лору.', category: 'lore', rarity: 'epic', metric: 'loreCorrect', target: 100, rewards: [xp('lore-hundred-xp', 75), item('lore-title', 'title', 'title-living-library', 'Жива бібліотека')] },
  { id: 'secret-comeback', name: 'Незламна воля', description: 'Відгадай героя після десяти або більше неправильних спроб.', category: 'secret', rarity: 'epic', metric: 'comebackWins', target: 1, hidden: true, rewards: [xp('secret-comeback-xp', 60), item('comeback-emblem', 'emblem', 'emblem-unbroken', 'Емблема незламності')] },
] as const

type ExtraSpec = { id:string; name:string; description:string; category:AchievementCategory; rarity:AchievementRarity; metric:AchievementMetric; target:number; xp:number; hidden?:boolean }
function createExpandedAchievements(): AchievementDefinition[] {
  const specs: ExtraSpec[] = [];
  const add = (category:AchievementCategory, metric:AchievementMetric, rows:[number,string,string,AchievementRarity,number][], hidden=false) => rows.forEach(([target,name,description,rarity,reward]) => specs.push({id:(hidden?'secret-':'')+category+'-'+metric+'-'+target,name,description,category,rarity,metric,target,xp:reward,hidden}));
  add('first-steps','solvedRounds',[[2,'Розминка','Розгадай 2 унікальні раунди.','common',10],[5,'Перший розгін','Розгадай 5 унікальних раундів.','common',10],[15,'Упевнений темп','Розгадай 15 унікальних раундів.','uncommon',20],[35,'Стабільний результат','Розгадай 35 унікальних раундів.','uncommon',25],[75,'Знайоме поле','Розгадай 75 унікальних раундів.','rare',35],[150,'Справжній гравець','Розгадай 150 унікальних раундів.','rare',50],[250,'Загартований шукач','Розгадай 250 унікальних раундів.','epic',65],[400,'Господар арени','Розгадай 400 унікальних раундів.','epic',80],[600,'Велика колекція перемог','Розгадай 600 унікальних раундів.','legendary',100],[1000,'Тисяча розгадок','Розгадай 1000 унікальних раундів.','legendary',150],[1250,'Поза межами','Розгадай 1250 унікальних раундів.','legendary',175],[1500,'Нескінченна арена','Розгадай 1500 унікальних раундів.','legendary',200]]);
  add('mastery','firstTryWins',[[10,'Безпомилковий ритм','Здобудь 10 перемог із першої спроби.','rare',40],[50,'Око сокола','Здобудь 50 перемог із першої спроби.','epic',75],[100,'Читач думок','Здобудь 100 перемог із першої спроби.','legendary',125],[200,'Абсолютне передбачення','Здобудь 200 перемог із першої спроби.','legendary',175]]);
  add('mastery','totalGuesses',[[100,'Практика — шлях до майстерності','Зроби 100 зафіксованих спроб.','common',15],[500,'Аналітик','Зроби 500 зафіксованих спроб.','uncommon',30],[2000,'Зчитуєш гру','Зроби 2000 зафіксованих спроб.','rare',60],[5000,'Енциклопедія на ногах','Зроби 5000 зафіксованих спроб.','epic',100],[10000,'Десять тисяч спроб','Зроби 10000 зафіксованих спроб.','legendary',150],[25000,'Невтомний дослідник','Зроби 25000 зафіксованих спроб.','legendary',225]]);
  add('mastery','totalAccuracy90Wins',[[1,'Хірургічна точність','Досягни точності 90% після щонайменше 50 спроб.','epic',75]]);
  add('mastery','modeAccuracy80Wins',[[2,'Подвійна спеціалізація','Досягни точності 80% у двох режимах, маючи 25 спроб у кожному.','epic',65],[3,'Точність без кордонів','Досягни точності 80% у трьох режимах, маючи 25 спроб у кожному.','legendary',100],[5,'Без слабких місць','Досягни точності 80% у всіх п’яти режимах, маючи 25 спроб у кожному.','legendary',150]]);
  add('mastery','bestWinStreak',[[5,'Гаряча серія','Здобудь п’ять перемог поспіль.','uncommon',30],[10,'На куражі','Здобудь десять перемог поспіль.','epic',70],[20,'Нестримний','Здобудь двадцять перемог поспіль.','legendary',140]]);
  add('consistency','activeDays',[[50,'Постійний відвідувач','Грай у 50 різних календарних днів за UTC.','epic',60],[150,'Завжди напоготові','Грай у 150 різних календарних днів за UTC.','legendary',100],[200,'Невіддільний від гри','Грай у 200 різних календарних днів за UTC.','legendary',125],[300,'Рік у строю','Грай у 300 різних календарних днів за UTC.','legendary',150],[500,'Пів тисячі днів','Грай у 500 різних календарних днів за UTC.','legendary',200]]);
  add('consistency','dailyPlayStreak',[[5,'П’ять днів дисципліни','Заверши всі три раунди одного режиму п’ять днів поспіль за UTC.','epic',60],[7,'Тиждень без пропусків','Заверши всі три раунди одного режиму сім днів поспіль.','epic',80],[14,'Два тижні в строю','Заверши всі три раунди одного режиму 14 днів поспіль.','legendary',120],[30,'Місяць абсолютної відданості','Заверши всі три раунди одного режиму 30 днів поспіль.','legendary',200],[60,'Два місяці дисципліни','Заверши всі три раунди одного режиму 60 днів поспіль.','legendary',300]]);
  add('consistency','modeCompletionDays',[[10,'Майстер щоденних випробувань','Повністю заверши три раунди одного режиму в 10 різних днів.','rare',50],[25,'Залізний розклад','Повністю заверши три раунди одного режиму в 25 різних днів.','epic',85]]);
  const modeRows:[AchievementMetric,string,string][]=[['classicWins','Дедукція','у режимі «Дедукція»'],['quotesWins','Голоси','у режимі «Цитати»'],['abilitiesWins','Здібності','у режимі «Здібності»'],['itemsWins','Потайна лавка','у режимі «Потайна лавка»'],['loadingScreenWins','Арт героя','у режимі «Арт героя»']];
  for(const [metric,label,where] of modeRows) add('versatility',metric,[[5,'Перші кроки: '+label,'Здобудь 5 перемог '+where+'.','common',15],[10,'Знавець: '+label,'Здобудь 10 перемог '+where+'.','uncommon',25],[50,'Майстер: '+label,'Здобудь 50 перемог '+where+'.','epic',75],[100,'Легенда: '+label,'Здобудь 100 перемог '+where+'.','legendary',125]]);
  add('lore','loreCorrect',[[5,'Цікавий слухач','Відкрий 5 різних фактів у «Хроніках Доти».','common',15],[20,'Збирач переказів','Відкрий 20 різних фактів у «Хроніках Доти».','uncommon',25],[30,'Знавець переказів','Відкрий 30 різних фактів у «Хроніках Доти».','uncommon',30],[75,'Хранитель хронік','Відкрий 75 різних фактів у «Хроніках Доти».','rare',50],[150,'Голос історії','Відкрий 150 різних фактів у «Хроніках Доти».','epic',75],[200,'Мудрець світу Доти','Відкрий 200 різних фактів у «Хроніках Доти».','epic',90],[300,'Великий літописець','Відкрий 300 різних фактів у «Хроніках Доти».','legendary',125],[500,'Бібліотека Древніх','Відкрий 500 різних фактів у «Хроніках Доти».','legendary',150],[750,'Пам’ять світу','Відкрий 750 різних фактів у «Хроніках Доти».','legendary',175],[1000,'Усе пам’ятаєш','Відкрий 1000 різних фактів у «Хроніках Доти».','legendary',225],[40,'Безпомилковий хроніст','Відкрий 40 різних фактів у «Хроніках Доти».','rare',20]]);
  add('lore','loreCorrect',[[400,'Літопис без меж','Відкрий 400 різних фактів у «Хроніках Доти».','legendary',140]]);
  add('secret','firstTryWins',[[15,'Точне передчуття','Здобудь 15 перемог із першої спроби.','rare',45],[50,'Безпомилковий мисливець','Здобудь 50 перемог із першої спроби.','epic',90],[100,'Ідеальний інстинкт','Здобудь 100 перемог із першої спроби.','legendary',150]],true);
  add('secret','bestWinStreak',[[15,'Поза межами серії','Здобудь 15 перемог поспіль.','epic',100],[25,'Невідворотна перемога','Здобудь 25 перемог поспіль.','legendary',180]],true);
  add('secret','fullyCompletedDays',[[3,'Три повні дні','Повністю заверши всі п’ять режимів упродовж трьох різних днів.','legendary',125],[7,'Тиждень абсолюту','Повністю заверши всі п’ять режимів упродовж семи різних днів.','legendary',175]],true);
  add('secret','totalModeWins',[[15,'Мандрівник між світами','Здобудь 15 перемог у п’яти основних режимах.','epic',90],[25,'П’ять шляхів','Здобудь 25 перемог у п’яти основних режимах.','legendary',140]],true);
  add('secret','totalAccuracy95Wins',[[1,'Абсолютна точність','Досягни точності 95% після щонайменше 100 спроб.','legendary',125]],true);
  add('secret','modeAccuracy90Wins',[[3,'Три бездоганні стилі','Досягни точності 90% у трьох режимах, маючи щонайменше 50 спроб у кожному.','legendary',175]],true);
  add('secret','comebackCount',[[2,'Повернення з безодні','Двічі відгадай героя після десяти або більше помилок.','epic',85],[5,'Незламний дух II','П’ять разів відгадай героя після десяти або більше помилок.','legendary',150]],true);
  add('secret','activeDays',[[250,'Той, хто повертається','Грай у 250 різних календарних днів за UTC.','epic',90],[365,'Рік за роком','Грай у 365 різних календарних днів за UTC.','legendary',200]],true);
  add('secret','dailyPlayStreak',[[10,'Залізна дисципліна','Заверши всі три раунди одного режиму 10 днів поспіль за UTC.','legendary',125],[21,'Три тижні поспіль','Заверши всі три раунди одного режиму 21 день поспіль.','legendary',175],[90,'Незламний ритуал','Заверши всі три раунди одного режиму 90 днів поспіль.','legendary',300]],true);
  add('secret','dailyModeCompletions',[[100,'Сотня завершених днів','Повністю заверши три раунди одного режиму у 100 різних днях.','epic',120],[250,'Невтомний хранитель ритуалу','Повністю заверши три раунди одного режиму у 250 різних днях.','legendary',220]],true);
  add('secret','loreCorrect',[[100,'Голос давніх','Відкрий 100 різних фактів у «Хроніках Доти».','epic',100]],true);
  const cosmetics: Record<string, AchievementReward> = {
    'first-steps-solvedRounds-1000': item('thousand-wins-frame','profile-frame','frame-thousand-wins','Рамка тисячі перемог'),
    'mastery-firstTryWins-100': item('perfect-instinct-title','title','title-perfect-instinct','Ідеальний інстинкт'),
    'consistency-activeDays-300': item('year-veteran-emblem','emblem','emblem-year-veteran','Емблема ветерана року'),
    'versatility-classicWins-100': item('deduction-master-decoration','decoration','decoration-deduction-seal','Печатка майстра дедукції'),
    'lore-loreCorrect-500': item('lore-keeper-title','title','title-lore-keeper','Хранитель хронік'),
    'secret-secret-dailyPlayStreak-21': item('three-weeks-decoration','decoration','decoration-three-weeks','Знак трьох тижнів'),
  };
  return specs.map(definition=>({id:definition.id,name:definition.name,description:definition.description,category:definition.category,rarity:definition.rarity,metric:definition.metric,target:definition.target,...(definition.hidden?{hidden:true}:{}),rewards:[xp(definition.id+'-xp',definition.xp),...(cosmetics[definition.id]?[cosmetics[definition.id]]:[])]}));
}
export const ACHIEVEMENTS: readonly AchievementDefinition[] = [...BASE_ACHIEVEMENTS,...createExpandedAchievements()];
if(ACHIEVEMENTS.length!==120 || new Set(ACHIEVEMENTS.map(item=>item.id)).size!==ACHIEVEMENTS.length) throw new Error('Achievement catalog integrity check failed: '+ACHIEVEMENTS.length+' definitions, '+new Set(ACHIEVEMENTS.map(item=>item.id)).size+' unique IDs.');
const MODES: readonly StatsMode[] = ['classic', 'quotes', 'abilities', 'loading-screens', 'items']

export function createInitialAchievements(): AchievementState {
  return { schemaVersion: 1, catalogVersion: 1, unlocked: {}, rewardGrants: [] }
}
const REWARD_TYPES = new Set(['xp', 'profile-frame', 'title', 'emblem', 'decoration', 'collectible'])
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function isReward(value: unknown): value is AchievementReward {
  if (!isRecord(value) || typeof value.id !== 'string' || !value.id.trim() || typeof value.type !== 'string' || !REWARD_TYPES.has(value.type)) return false
  if (value.type === 'xp') return Number.isSafeInteger(value.amount) && Number(value.amount) > 0
  return typeof value.assetId === 'string' && Boolean(value.assetId.trim()) && typeof value.name === 'string' && Boolean(value.name.trim())
}
function isIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) && !Number.isNaN(Date.parse(value))
}
function isAchievementState(value: unknown): value is AchievementState {
  if (!isRecord(value) || value.schemaVersion !== 1 || value.catalogVersion !== 1 || !isRecord(value.unlocked) || !Array.isArray(value.rewardGrants)) return false
  const unlocksValid = Object.entries(value.unlocked).every(([id, raw]) => {
    if (!id.trim() || !isRecord(raw) || raw.id !== id || !isIsoTimestamp(raw.unlockedAt) || !Array.isArray(raw.rewards)) return false
    return raw.rewards.every(isReward)
  })
  if (!unlocksValid) return false
  const grantIds = new Set<string>()
  return value.rewardGrants.every(raw => {
    if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id.trim() || grantIds.has(raw.id) ||
      typeof raw.achievementId !== 'string' || !raw.achievementId.trim() ||
      !isReward(raw.reward) || !isIsoTimestamp(raw.grantedAt)) return false
    grantIds.add(raw.id)
    return true
  })
}
export function loadAchievements(storage?: AchievementStorage | null): AchievementState {
  return readVersionedJson(ACHIEVEMENTS_STORAGE_KEY, {
    version: 1, fallback: createInitialAchievements(), validate: isAchievementState,
    migrations: { 0: value => value },
  }, storage)
}
export function saveAchievements(state: AchievementState, storage?: AchievementStorage | null): boolean {
  if (!isAchievementState(state)) return false
  const saved = writeVersionedJson(ACHIEVEMENTS_STORAGE_KEY, state, 1, storage)
  if (saved && storage == null && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('dotaguess:achievements-updated'))
  return saved
}

type MetricValues = Record<AchievementMetric, number>
function getMetrics(stats: StatisticsState, loreCompletedIds: readonly string[]): MetricValues {
  const summary = getStatsSummary(stats)
  const rounds = new Map<string, { mode: StatsMode; date: string; attempts: number; solved: boolean }>()
  const activeDates = new Set<string>()
  const completedByModeDay = new Map<string, Set<number>>()
  for (const event of stats.events) {
    activeDates.add(event.date)
    const id = event.mode + ':' + event.date + ':' + event.roundIndex
    const round = rounds.get(id) ?? { mode: event.mode, date: event.date, attempts: 0, solved: false }
    round.attempts++
    if (event.correct) round.solved = true
    rounds.set(id, round)
    if (round.solved) {
      const key = event.mode + ':' + event.date
      const indices = completedByModeDay.get(key) ?? new Set<number>()
      indices.add(event.roundIndex)
      completedByModeDay.set(key, indices)
    }
  }
  const solved = [...rounds.values()].filter(round => round.solved)
  const modeWins = MODES.map(mode => solved.filter(round => round.mode === mode).length)
  // A streak belongs to one mode; alternating modes cannot be combined.
  let bestDailyPlayStreak = 0
  for (const mode of MODES) {
    const dates = [...completedByModeDay.entries()]
      .filter(([key, indices]) => key.startsWith(mode + ':') && indices.size === 3)
      .map(([key]) => key.slice(mode.length + 1))
      .sort()
    let streak = 0
    let previous = ''
    for (const date of dates) {
      const day = Date.parse(date + 'T00:00:00.000Z')
      const prev = previous ? Date.parse(previous + 'T00:00:00.000Z') : NaN
      streak = previous && day - prev === 86_400_000 ? streak + 1 : 1
      bestDailyPlayStreak = Math.max(bestDailyPlayStreak, streak)
      previous = date
    }
  }
  const accuracy80Wins = summary.totalGuesses >= 25 && summary.accuracy >= 80 ? 1 : 0
  return {
    solvedRounds: solved.length,
    firstTryWins: solved.filter(round => round.attempts === 1).length,
    activeDays: activeDates.size,
    dailyModeCompletions: [...completedByModeDay.values()].filter(indices => indices.size === 3).length,
    fullyCompletedDays: summary.fullyCompletedDays,
    allModesWon: modeWins.every(count => count > 0) ? 5 : modeWins.filter(Boolean).length,
    classicWins: modeWins[0], quotesWins: modeWins[1], abilitiesWins: modeWins[2], loadingScreenWins: modeWins[3], itemsWins: modeWins[4],
    accuracy80Wins,
    comebackWins: solved.some(round => round.attempts >= 11) ? 1 : 0,
    comebackCount: solved.filter(round => round.attempts >= 11).length,
    totalModeWins: solved.length,
    modeCompletionDays: Math.max(0, ...MODES.map(mode => [...completedByModeDay.entries()].filter(([key, indices]) => key.startsWith(mode + ':') && indices.size === 3).length)),
    loreCorrect: new Set(loreCompletedIds).size,
    dailyPlayStreak: bestDailyPlayStreak,
    totalGuesses: summary.totalGuesses,
    bestWinStreak: summary.bestWinStreak,
    totalAccuracy90Wins: summary.totalGuesses >= 50 && summary.accuracy >= 90 ? 1 : 0,
    modeAccuracy80Wins: MODES.filter(mode => summary.byMode[mode].totalGuesses >= 25 && summary.byMode[mode].accuracy >= 80).length,
    totalAccuracy95Wins: summary.totalGuesses >= 100 && summary.accuracy >= 95 ? 1 : 0,
    modeAccuracy90Wins: MODES.filter(mode => summary.byMode[mode].totalGuesses >= 50 && summary.byMode[mode].accuracy >= 90).length,
  }
}
export function evaluateAchievements(
  state: AchievementState, progression: ProgressionState, stats: StatisticsState,
  loreCompletedIds: readonly string[], now = new Date().toISOString(),
): { achievements: AchievementState; progression: ProgressionState; newlyUnlocked: AchievementUnlock[] } {
  const metrics = getMetrics(stats, loreCompletedIds)
  const unlocked = { ...state.unlocked }
  const rewardGrants = [...state.rewardGrants]
  let nextProgression = progression
  const newlyUnlocked: AchievementUnlock[] = []
  for (const definition of ACHIEVEMENTS) {
    if (unlocked[definition.id] || metrics[definition.metric] < definition.target) continue
    const entry: AchievementUnlock = { id: definition.id, unlockedAt: now, rewards: definition.rewards }
    for (const reward of definition.rewards) {
      const grantId = 'achievement:' + definition.id + ':' + reward.id
      if (rewardGrants.some(grant => grant.id === grantId)) continue
      if (reward.type === 'xp') nextProgression = grantXp(nextProgression, { id: grantId, amount: reward.amount })
      rewardGrants.push({ id: grantId, achievementId: definition.id, reward, grantedAt: now })
    }
    unlocked[definition.id] = entry
    newlyUnlocked.push(entry)
  }
  return {
    achievements: { schemaVersion: 1, catalogVersion: 1, unlocked, rewardGrants },
    progression: nextProgression, newlyUnlocked,
  }
}
export function getAchievementOverview(
  state: AchievementState, stats: StatisticsState, loreCompletedIds: readonly string[],
): AchievementOverview {
  const metrics = getMetrics(stats, loreCompletedIds)
  const items: AchievementOverviewItem[] = []
  let hiddenCount = 0
  for (const definition of ACHIEVEMENTS) {
    const unlock = state.unlocked[definition.id]
    if (definition.hidden && !unlock) { hiddenCount++; continue }
    items.push({
      id: definition.id, name: definition.name, description: definition.description,
      category: definition.category, rarity: definition.rarity,
      progress: { current: Math.min(definition.target, metrics[definition.metric]), target: definition.target },
      unlocked: Boolean(unlock), ...(unlock ? { unlockedAt: unlock.unlockedAt } : {}),
      rewards: definition.rewards,
    })
  }
  const unlockedCount = ACHIEVEMENTS.filter(definition => Boolean(state.unlocked[definition.id])).length
  return { items, hiddenCount, unlockedCount, totalVisible: items.length, completionPercent: ACHIEVEMENTS.length ? Math.min(100, Math.round(unlockedCount / ACHIEVEMENTS.length * 100)) : 0 }
}

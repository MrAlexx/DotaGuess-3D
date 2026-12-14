export type LoreQuestion = {
  id: string
  category: string
  difficulty: 'Новачок' | 'Знавець' | 'Експерт'
  prompt: string
  options: string[]
  answer: number
  explanation: string
  source: string
  assetState: string
}

const source = 'https://www.dota2.com/crownfall/comic'
export const loreQuestions: LoreQuestion[] = [
  { id:'cf1', category:'Crownfall · Skywrath', difficulty:'Новачок', prompt:'Де розташоване Гніздо (The Nest), описане на початку коміксу «Ascension Day»?', options:['У серці Ейрі, на найвищому шпилі Skywrath','У пустелях Druud, біля Gale Crater','На узбережжі Icewrack','У нетрях Midgate'], answer:0, explanation:'Оповідь описує The Nest як місце в серці Eyrie, на найвищому шпилі Skywrath.', source, assetState:'001' },
  { id:'cf2', category:'Crownfall · Skywrath', difficulty:'Новачок', prompt:'Чим The Nest є для королеви Імперії?', options:['В’язницею для полонених','Місцем її влади — seat of power','Святилищем Scree’Auk','Штабом Kazurai'], answer:1, explanation:'У вступній оповіді The Nest прямо названо місцем влади королеви Імперії.', source, assetState:'001' },
  { id:'cf3', category:'Crownfall · Персонажі', difficulty:'Новачок', prompt:'Яку посаду Драгонус називає під час звернення до королеви?', options:['Командир Kazurai','Головний маг Druud','Капітан Queensguard','Наставник Shendelzare'], answer:2, explanation:'Драгонус представляється як captain of the Queensguard.', source, assetState:'005' },
  { id:'cf4', category:'Crownfall · Події', difficulty:'Знавець', prompt:'Яку подію, за словами придворного, відзначає свято Day of Ascension?', options:['Повернення Shendelzare до Skywrath','Перемогу над Abyssal Horde','Заснування Queensguard','Вигнання зрадників королевою'], answer:3, explanation:'Придворний пояснює, що королева святкує річницю дня, коли вигнала зрадників. Це формулювання персонажа в коміксі, а не незалежна оцінка подій.', source, assetState:'003' },
  { id:'cf5', category:'Crownfall · Події', difficulty:'Знавець', prompt:'Який підрозділ Імперія наказує створити наприкінці коміксу?', options:['Soar of Queensguard','Abyssal Horde','Order of Scree’Auk','Skywrath Royal Mages'], answer:0, explanation:'У фінальній панелі королева наказує сформувати Soar of Queensguard для пошуку тих, кого вона вважає зрадниками.', source, assetState:'014' },
  { id:'cf6', category:'Crownfall · Персонажі', difficulty:'Експерт', prompt:'Кому Імперія доручає очолити новостворений Soar of Queensguard?', options:['Dragonus','Kez','Axe','Crystal Maiden'], answer:0, explanation:'Королева прямо каже, що цей загін мав би очолювати Dragonus.', source, assetState:'014' },
]


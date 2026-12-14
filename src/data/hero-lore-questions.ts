export type HeroLoreQuestion = {
  id: string
  hero: string
  difficulty: 'Новачок' | 'Знавець' | 'Експерт'
  prompt: string
  options: string[]
  answer: number
  explanation: string
  source: string
  image: string
  imageAlt: string
}

export const heroLoreQuestions: HeroLoreQuestion[] = [
  {
    id: 'am-01', hero: 'Anti-Mage', difficulty: 'Знавець',
    prompt: 'Як називався монастир, у якому навчалися монахи, чию загибель побачив майбутній Anti-Mage?',
    options: ['Орден Безмовності', 'Ейрі', 'Турстаркурі', 'Блакитне Серце'], answer: 2,
    explanation: 'У біографії Anti-Mage йдеться про монахів Турстаркурі та їхній гірський монастир.',
    source: 'https://www.dota2.com/hero/Anti-mage',
    image: '/assets/loading-screens-full/blessed_gifts_of_the_temple_ls/full.jpg',
    imageAlt: 'A monk and a temple guardian beneath a warm mountain sky.'
  },
  {
    id: 'am-02', hero: 'Anti-Mage', difficulty: 'Експерт',
    prompt: 'Ким був єдиний юнак, що вижив після нападу Легіону Мертвого бога на Турстаркурі?',
    options: ['Учнем Легіону', 'Паломником, якого ще не прийняли до монастиря', 'Прийнятим монахом', 'Командиром оборони'], answer: 1,
    explanation: 'Він прибув до монастиря як паломник у пошуках мудрості, але ще не був прийнятий до братства.',
    source: 'https://www.dota2.com/hero/Anti-mage',
    image: '/assets/loading-screens-full/the_hazhadal_magebreaker_hazhadal_magebreaker_loading_screen/full.jpg',
    imageAlt: 'A masked warrior associated with the Hazhadal magebreaker tradition.'
  },
  {
    id: 'jug-01', hero: 'Juggernaut', difficulty: 'Новачок',
    prompt: 'Яке справжнє ім’я Juggernaut?',
    options: ['Yurnero', 'Traxex', 'Mogul Khan', 'Rylai'], answer: 0,
    explanation: 'Офіційна біографія починається з імені Yurnero — Juggernaut.',
    source: 'https://www.dota2.com/hero/juggernaut',
    image: '/assets/loading-screens-full/esl_dashing_bladelord_loadingscreen/full.jpg',
    imageAlt: 'Juggernaut in his iconic mask, holding his curved blade.'
  },
  {
    id: 'jug-02', hero: 'Juggernaut', difficulty: 'Експерт',
    prompt: 'Що сталося з Isle of Masks після вигнання Yurnero?',
    options: ['Острів замерз у льодах Icewrack', 'Його захопив Легіон Мертвого бога', 'Його перенесли до Eyrie', 'Острів зник під хвилями внаслідок магії'], answer: 3,
    explanation: 'Біографія розповідає, що невдовзі після вигнання острів зник під водою внаслідок магії помсти.',
    source: 'https://www.dota2.com/hero/juggernaut',
    image: '/assets/loading-screens-full/emerald_ocean_loading_screen/full.jpg',
    imageAlt: 'A pirate ship sailing across bright open water.'
  },
  {
    id: 'drow-01', hero: 'Drow Ranger', difficulty: 'Новачок',
    prompt: 'Яке ім’я від народження має Drow Ranger?',
    options: ['Lyralei', 'Rylai', 'Traxex', 'Aiushtha'], answer: 2,
    explanation: 'У біографії прямо сказано, що її дане ім’я — Traxex.',
    source: 'https://www.dota2.com/hero/drowranger',
    image: '/assets/loading-screens-full/traxex_loadingscreen/full.jpg',
    imageAlt: 'Drow Ranger in a shadowed forest, bow ready.'
  },
  {
    id: 'drow-02', hero: 'Drow Ranger', difficulty: 'Знавець',
    prompt: 'Чи була Traxex представницею народу Drow за походженням?',
    options: ['Ні, її батьки були мандрівниками, а Drow її прихистили', 'Так, вона народилася серед Drow', 'Її всиновили люди з каравану', 'Вона була створена магією Drow'], answer: 0,
    explanation: 'Traxex сама не була Drow: її батьки-мандрівники загинули під час нападу бандитів, а народ Drow знайшов і прихистив дівчинку.',
    source: 'https://www.dota2.com/hero/drowranger',
    image: '/assets/loading-screens-full/anuxi_drow_wurm_loading/full.jpg',
    imageAlt: 'A Drow huntress beside a strange forest creature.'
  },
  {
    id: 'lina-01', hero: 'Lina', difficulty: 'Новачок',
    prompt: 'Ким доводиться Crystal Maiden героїні Lina?',
    options: ['Наставницею', 'Молодшою сестрою', 'Двоюрідною сестрою', 'Донькою'], answer: 1,
    explanation: 'Lina та Rylai (Crystal Maiden) — рідні сестри; Rylai молодша.',
    source: 'https://www.dota2.com/hero/Lina/?l=english',
    image: '/assets/loading-screens-full/reborn_phoenixlina_reborn_phoenixlina_loadingscreen/full.jpg',
    imageAlt: 'Lina surrounded by the flames of her phoenix form.'
  },
  {
    id: 'cm-01', hero: 'Crystal Maiden', difficulty: 'Знавець',
    prompt: 'До якого краю відправили Rylai, коли її крижана магія почала створювати проблеми?',
    options: ['Поля Одвічної Різанини', 'Тисяча Озер', 'Пустеля Мізрул', 'Icewrack'], answer: 3,
    explanation: 'Після того як Lina відправили на південь, Rylai заслали до холодного північного краю Icewrack.',
    source: 'https://www.dota2.com/hero/crystalmaiden',
    image: '/assets/loading-screens-full/icewrack_warden_loadingscreen2/full.jpg',
    imageAlt: 'A frost-clad guardian in the frozen wastes of Icewrack.'
  },
  {
    id: 'axe-01', hero: 'Axe', difficulty: 'Новачок',
    prompt: 'Як звали Axe до того, як він проголосив себе генералом Червоної Мряки й узяв титул Axe?',
    options: ['Yurnero', 'Nevermore', 'Kardel', 'Mogul Khan'], answer: 3,
    explanation: 'Біографія називає його Mogul Khan — спершу простим піхотинцем армії Червоної Мряки.',
    source: 'https://www.dota2.com/workshop/requirements/axe?l=ukrainian',
    image: '/assets/loading-screens-full/artgerm_axe/full.jpg',
    imageAlt: 'A battle-hardened warrior in a snowy mountain pass.'
  },
  {
    id: 'axe-02', hero: 'Axe', difficulty: 'Експерт',
    prompt: 'Скільки воїнів залишилося в армії Axe, коли він проголосив себе новим генералом?',
    options: ['Жодного', 'Половина початкового війська', 'Сім', 'Сто'], answer: 0,
    explanation: 'Його армія налічувала нуль воїнів: частина загинула в боях, а значну кількість убив сам Axe.',
    source: 'https://www.dota2.com/workshop/requirements/axe?l=ukrainian',
    image: '/assets/loading-screens-full/axe_blackthorn_loadingscreen/full.jpg',
    imageAlt: 'A red-armoured warrior charging into battle.'
  },
  {
    id: 'pudge-01', hero: 'Pudge', difficulty: 'Знавець',
    prompt: 'Де працює м’ясник Pudge на початку своєї біографії?',
    options: ['На острові Масок', 'На Полях Одвічної Різанини', 'У пустелі Мізрул', 'У Турстаркурі'], answer: 1,
    explanation: 'Біографія описує, як Pudge працює на Полях Одвічної Різанини далеко на південь від Квоїджу.',
    source: 'https://www.dota2.com/workshop/requirements/pudge?l=ukrainian',
    image: '/assets/loading-screens-full/pudge_delicacies_of_butchery/full.jpg',
    imageAlt: 'A butcher at work in a dark slaughterhouse.'
  },
  {
    id: 'mir-01', hero: 'Mirana', difficulty: 'Знавець',
    prompt: 'Від чого Mirana відмовилася, коли присвятила своє життя Selemene?',
    options: ['Від претензій на мирські землі й титули', 'Від права командувати храмовою вартою', 'Від права бути принцесою Місяця', 'Від права володіти луком'], answer: 0,
    explanation: 'Офіційна біографія називає Mirana спадкоємицею королівської династії, яка зреклася претензій на мирську землю й титули заради служіння богині Місяця.',
    source: 'https://www.dota2.com/hero/mirana',
    image: '/assets/loading-screens-full/empress_of_the_moonlight_ls/full.jpg',
    imageAlt: 'A moonlit princess riding beneath a bright full moon.'
  },

  {
    id: 'inv-01', hero: 'Invoker', difficulty: 'Знавець',
    prompt: 'Яка риса вирізняла юного Invoker серед більшості магів його часу?',
    options: ['Він міг використовувати тільки одне закляття', 'Він чаклував лише під водою', 'Він міг опанувати щонайменше десять заклять', 'Він не потребував пам’яті для магії'], answer: 2,
    explanation: 'Біографія описує надзвичайну пам’ять Invoker: ще в юності він опанував не менше десяти заклять, тоді як інші маги зазвичай знали значно менше.',
    source: 'https://www.dota2.com/hero/invoker',
    image: '/assets/loading-screens-full/ti8_invoker_prism_crystal_spellcaster_ls/full.jpg',
    imageAlt: 'A spellcaster manipulating several streams of arcane energy.'
  },
  {
    id: 'brew-01', hero: 'Brewmaster', difficulty: 'Новачок',
    prompt: 'Як звали Brewmaster до того, як він здобув свій титул?',
    options: ['Aurel', 'Mangix', 'Kaldr', 'Banehallow'], answer: 1,
    explanation: 'Офіційна біографія називає його Mangix — нащадком смертної матері та Небесного батька.',
    source: 'https://www.dota2.com/hero/brewmaster',
    image: '/assets/loading-screens-full/desert_wanderer_desert_wanderer_loading_screen/full.jpg',
    imageAlt: 'An ogre traveller in a desert encampment.'
  },
  {
    id: 'brew-02', hero: 'Brewmaster', difficulty: 'Експерт',
    prompt: 'Яку мету шукає Brewmaster, мандруючи світом?',
    options: ['Створити першого голема', 'Здобути трон королівства Slom', 'Відповідь на давній духовний розкол між світами духів і матеріальним світом', 'Повернути затонулий острів'], answer: 2,
    explanation: 'Його народ відправив його в мандри шукати просвітлення та відповідь, яка могла б знову поєднати духовний і матеріальний плани.',
    source: 'https://www.dota2.com/hero/brewmaster',
    image: '/assets/loading-screens-full/ti6_keyart_brewmaster/full.jpg',
    imageAlt: 'A Brewmaster amid a chaotic clash of spirits and warriors.'
  },
  {
    id: 'alch-01', hero: 'Alchemist', difficulty: 'Новачок',
    prompt: 'Що Razzil Darkbrew намагався перетворити на золото?',
    options: ['Цілу гору', 'Море', 'Стародавній храм', 'Королівську корону'], answer: 0,
    explanation: 'Razzil оголосив, що перетворить цілу гору на золото. Після двох десятиліть підготовки експеримент завершився катастрофою.',
    source: 'https://www.dota2.com/hero/alchemist',
    image: '/assets/loading-screens-full/alchemist_minotaur_champion_ls_regal/full.jpg',
    imageAlt: 'An alchemical champion surrounded by the spoils of a dangerous experiment.'
  },
  {
    id: 'alch-02', hero: 'Alchemist', difficulty: 'Знавець',
    prompt: 'З ким Razzil об’єднався після невдалого експерименту та ув’язнення?',
    options: ['З вигнаним магом з Icewrack', 'З огром, який став його співучасником утечі', 'З королівським алхіміком', 'З ватажком піратів'], answer: 1,
    explanation: 'У камері Razzil опинився поруч із лютим огром. Алхімік створив для нього настоянку, яка допомогла їм утекти, після чого вони вирішили працювати разом.',
    source: 'https://www.dota2.com/hero/alchemist',
    image: '/assets/loading-screens-full/dota_keyart_ogremagi_loadingscreen/full.jpg',
    imageAlt: 'An ogre and his unlikely companion travelling together.'
  },
  {
    id: 'sil-01', hero: 'Silencer', difficulty: 'Знавець',
    prompt: 'Чому Nortrom вважали невдалим учнем ордену Aeol Drias?',
    options: ['Він не мав голосу від народження', 'Він не міг читати стародавні книги', 'Він відмовлявся вивчати бойові мистецтва', 'Він не міг чаклувати, хоча його готували стати великим магом'], answer: 3,
    explanation: 'Nortrom був задуманий як вершина багаторічної підготовки ордену, але під час навчання не міг застосувати жодного закляття. Згодом виявилося, що його сила — у здатності зупиняти магію інших.',
    source: 'https://www.dota2.com/hero/silencer',
    image: '/assets/loading-screens-full/silencer_whisper_tribunal/full.jpg',
    imageAlt: 'A silent mage wielding a radiant arcane blade.'
  },
  {
    id: 'lyc-01', hero: 'Lycan', difficulty: 'Новачок',
    prompt: 'Яке справжнє ім’я Lycan?',
    options: ['Mogul Khan', 'Mangix', 'Razzil', 'Banehallow'], answer: 3,
    explanation: 'Офіційна біографія називає Lycan спадкоємцем дому Ambry на ім’я Banehallow.',
    source: 'https://www.dota2.com/hero/lycan',
    image: '/assets/loading-screens-full/dota_keyart_lycan_loadingscreen/full.jpg',
    imageAlt: 'A wolf-like warrior hunting through a dark forest.'
  },
  {
    id: 'ursa-01', hero: 'Ursa', difficulty: 'Новачок',
    prompt: 'Як звати воїна-урсина, відомого як Ursa?',
    options: ['Sylla', 'Barathrum', 'Ulfsaar', 'Harbinger'], answer: 2,
    explanation: 'Його ім’я — Ulfsaar. Він є найзапеклішим воїном свого племені та захищає рідні землі й народ.',
    source: 'https://www.dota2.com/hero/ursa',
    image: '/assets/loading-screens-full/circus_ursa_ls/full.jpg',
    imageAlt: 'A fierce ursine warrior on a winter festival poster.'
  },
  {
    id: 'gyro-01', hero: 'Gyrocopter', difficulty: 'Знавець',
    prompt: 'Що Aurel знайшов після виходу на пенсію, що надихнуло його створити Gyrocopter?',
    options: ['Креслення бойового голема', 'Стародавній драконячий двигун', 'Забуту незавершену схему літального апарата', 'Магічний компас'], answer: 2,
    explanation: 'Колишній інженер отримав незавершену схему давно забутого проєкту — першого у світі пілотованого немагічного літального апарата.',
    source: 'https://www.dota2.com/hero/gyrocopter',
    image: '/assets/loading-screens-full/dwarven_gyrocopter_loading_screen/full.jpg',
    imageAlt: 'A compact flying machine crossing a stormy sky.'
  },
  {
    id: 'ld-01', hero: 'Lone Druid', difficulty: 'Знавець',
    prompt: 'Як звали мудрого друїда, який отримав Seed і став відомим як Lone Druid?',
    options: ['Nortrom', 'Sylla', 'Aurel', 'Ulfsaar'], answer: 1,
    explanation: 'Біографія розповідає про Sylla, старійшину та провидця Ведмежого клану, якому довірили Seed.',
    source: 'https://www.dota2.com/hero/lone-druid',
    image: '/assets/loading-screens-full/seed_of_rebirth_seed_of_rebirth_loadscreen/full.jpg',
    imageAlt: 'An ancient seed glowing in the heart of a forest.'
  },
  {
    id: 'qop-01', hero: 'Queen of Pain', difficulty: 'Експерт',
    prompt: 'Хто прикликав Akasha у світ смертних?',
    options: ['Королева Skywrath', 'Король Elze, який шукав заборонених насолод болю', 'Орден Oyo під час ритуалу', 'Invoker, щоб навчити її магії'], answer: 1,
    explanation: 'Біографія розповідає, що Ecclesiast-King of Elze доручив демонологам прикликати йому особисту суккубу, і так з’явилася Akasha.',
    source: 'https://www.dota2.com/hero/queenofpain',
    image: '/assets/loading-screens-full/queen_of_pain_loadingscreen/full.jpg',
    imageAlt: 'A demonic queen with wings spread against a dark sky.'
  },
  {
    id: 'doom-01', hero: 'Doom', difficulty: 'Знавець',
    prompt: 'За що Lucifer був вигнаний зі свого царства?',
    options: ['За непокору — він відмовився схилити коліно', 'За зраду свого війська', 'За спробу привласнити трон', 'За викрадення вогню'], answer: 0,
    explanation: 'Офіційна біографія називає його колишнім улюбленим генералом, якого вигнали за непокору: він не став схиляти коліно.',
    source: 'https://www.dota2.com/hero/doom',
    image: '/assets/loading-screens-full/doom_the_fallen_ls/full.jpg',
    imageAlt: 'A fallen infernal warrior surrounded by fire.'
  },

  { id: 'tide-01', hero: 'Tidehunter', difficulty: 'Новачок', prompt: 'Яке ім’я носив Tidehunter, коли був чемпіоном Затонулих островів?', options: ['Leviathan', 'Kunkka', 'Maelrawn', 'Slardar'], answer: 0, explanation: 'Valve прямо називає Tidehunter Левіафаном і згадує, що колись він був чемпіоном Затонулих островів.', source: 'https://www.dota2.com/hero/tidehunter', image: '/assets/loading-screens-full/drowning_trench_loadingscreen/full.jpg', imageAlt: 'A dark underwater trench beneath the surface of the sea.' },
  { id: 'slardar-01', hero: 'Slardar', difficulty: 'Знавець', prompt: 'До якого народу належить Slardar?', options: ['Народу Drow', 'Племені кентаврів', 'Клану Ведмедів', 'Slithereen — одному з народів Глибин'], answer: 3, explanation: 'В офіційній біографії Slardar названий Slithereen, одним із Deep Ones і охоронцем мережі затонулих міст.', source: 'https://www.dota2.com/hero/slardar', image: '/assets/loading-screens-full/drowned_siren_drowned_siren_loadingscreen/full.jpg', imageAlt: 'An ancient sea creature moving through the drowned depths.' },
  { id: 'shaman-01', hero: 'Shadow Shaman', difficulty: 'Новачок', prompt: 'Як звали юного помічника мандрівного шахрая, який згодом став Shadow Shaman?', options: ['Zharvakko', 'Rhasta', 'Leviathan', 'Lanaya'], answer: 1, explanation: 'Офіційна біографія розповідає, що мандрівний шахрай підібрав юного Rhasta, а згодом його дар став основою імені Shadow Shaman.', source: 'https://www.dota2.com/workshop/requirements/shadow_shaman?l=english', image: '/assets/loading-screens-full/teller_of_the_auspice_teller_of_the_auspice/full.jpg', imageAlt: 'A mysterious fortune-teller reading signs from an ancient ritual.' },

]

const difficultyOrder = [0x041d, 0x0417, 0x0415]
heroLoreQuestions.sort((a, b) => difficultyOrder.indexOf(a.difficulty.charCodeAt(0)) - difficultyOrder.indexOf(b.difficulty.charCodeAt(0)))


# DotaGuess 3.0 — план виконання механік
Останнє оновлення: 2026-12-14 18:49
Робоча папка: `D:\DotaGuess-Workspace\Dota 3.0`

## Межі відповідальності
**Технічна розробка:** механіки, дані, стан раундів, алгоритми, збереження, інтеграції, тести, продуктивність.
**Окремий напрям дизайнера:** 3D-світ, графіка, текстури, композиція, анімації, ефекти та візуальна система. Візуальні файли не змінювати без окремої технічної потреби.

## Статуси
- [x] Готово та перевірено.
- [~] Частково готово / потрібна додаткова робота.
- [ ] У планах.
- [!] Блокер.

## P0 — стабілізація бази — ЗАВЕРШЕНО
- [x] Оновлений Browser QA для актуальних маршрутів і селекторів.
- [x] Classic: 3 щоденні раунди, Enter submit, 6 неправильних відповідей без підказок, перемога на кожному раунді.
- [x] Mobile viewport 390 px без горизонтального overflow.
- [x] Browser page errors = 0.
- [x] Підтверджено: Classic не має progressive hints. Попередня згадка про 2/4/6 була помилковою інтерпретацією застарілого QA.
- [x] Abilities: поточне правило — одна випадкова здібність одного героя на кожен із 3 раундів; формат не змінювали.

## P1 — спільна технічна основа — ЗАВЕРШЕНО
### Спільне ядро
- [x] Спільний `round-engine.ts` використовується Classic, Quotes, Abilities, Loading Screens.
- [x] Дублікатні відповіді в одному раунді відхиляються; після перемоги нові відповіді не приймаються.
- [x] Спільний `daily.ts`: UTC date key, FNV seed hash, seeded PRNG, Fisher–Yates shuffle.
- [x] Quotes, Abilities, Loading Screens використовують shared daily helpers без зміни seed strings і legacy random paths.
- [x] Compatibility tests підтверджують незмінність щоденних цілей для Quotes/Abilities/Loading Screens.
- [x] Shared autocomplete + keyboard controller для Classic, Quotes, Abilities, Loading Screens: пошук, виключення вже використаних героїв, ArrowUp/Down, Enter, Escape; click-to-submit збережено.
- [x] Safe persistence adapter: захищене читання/запис, JSON validation, обробка недоступного storage і quota/security exceptions.
### Версії та міграції збережень
- [x] Додано versioned JSON adapter з окремим schema marker.
- [x] Міграції виконуються послідовно; змінений payload записується до оновлення schema marker. Identity migration не переписує старі дані.
- [x] Захист від майбутньої schema version та відсутнього кроку міграції.
- [x] Запис старішою версією блокується, якщо наявний schema marker належить майбутній версії.
- [x] Classic v5 також переведено на versioned persistence.
- [x] Classic legacy v4/v3/v2 читаються як read-only джерела й переносяться у v5; старі ключі не видаляються. Порожній/майбутній v5 не перезаписується старішими даними.
- [x] Валідатор daily saves перевіряє реальну календарну UTC-дату, структуру раундів, числові ID і дублікати.
### UTC-дата, дублікати та відновлення
- [x] Тести UTC midnight boundary, різних offset/timezone і DST; дата змінюється на межі UTC, а не локальної півночі.
- [x] Дублікатні guesses і guesses після solved перевірені unit tests round engine.
- [x] Додано `useUtcDateKey`: Quotes, Abilities, Loading Screens перевіряють зміну UTC-дати кожні 15 секунд і після повернення вкладки у foreground. Classic має окреме оновлення дати щохвилини.
- [x] Додано `scripts/persistence-qa.mjs` та команду `npm run qa:persistence`.
- [x] Усі наявні локальні payloads збережені; QA працював в ізольованих браузерних контекстах із тестовими даними.

## P2 — завершення режимів — У РОБОТІ
- [x] Classic: edge cases, share result, статистика та persistence validation; unit + Browser QA пройшли.
- [x] Quotes: повтор аудіо, до 2 резервних clips, помилки/повторне завантаження; датасет 127 героїв / 2367 унікальних кліпів; unit + Browser QA PASS.
- [x] Abilities: 677/677 записів, heroId/name/slug, унікальні ID, 677/677 PNG іконок перевірені; fallback іконки перевірено Browser QA.
- [~] Loading Screens: 680 crop/full pairs і cropBox перевірені, 123/127 героїв покрито; 20+ спроб і full reveal Browser QA PASS. Візуальна оцінка композиції crop залишається у дизайнера.

## P3 — прогрес гравця
- [ ] Єдина статистика між режимами.
- [ ] Досягнення, XP та рівні — узгодити правила нарахування.
- [ ] Історія ігор.
- [ ] Профіль.
- [ ] Окреме рішення щодо акаунтів, backend і синхронізації.

## P4 — якість і продуктивність
- [ ] Code splitting важких модулів/даних; main chunk наразі близько 1.12 MB.
- [ ] Кешування та fallback для аудіо, зображень і моделей.
- [ ] Повний e2e desktop/mobile для кожного режиму.
- [ ] Перевірка консолі, network failures, storage quota, reload і відновлення.
- [ ] Деплой — окремо після завершення технічної стабілізації.

## Підсумкова перевірка P1 — 2026-12-14
- Unit tests: **66/66 PASS**, 13 test files.
- TypeScript + Vite production build: **PASS**.
- Основний Browser QA: **PASS** — 7/7 маршрутів; Classic 3/3 раунди; 6 помилок без підказок; Enter submission; mobile 390/390; 0 page errors.
- Persistence Browser QA після останнього захисту schema write: **PASS** — 7/7 маршрутів; 7/7 schema markers; 4/4 daily history records restored after a fresh page visit; 0 page errors.
- Залишився Vite warning про main JS chunk ~1.12 MB — це P4, не блокує P1.
- Візуальний напрям не змінювався.
- Git commit, push і deploy не виконувалися. Робоче дерево має сторонні незакомічені зміни — не робити reset/checkout/clean і не комітити їх.

## Наступний крок
P1 закрито. Почати P2 з Classic edge cases/share result або перейти до Quotes audio retry/fallback; виконувати по одному режиму з окремими тестами й звітом.

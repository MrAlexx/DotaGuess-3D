# DotaGuess 3.0 — доповнення до технічного аудиту
Дата: 2026-12-14, 18:38
Це доповнення **замінює попередні статуси P1** у первинному аудиті. Старі записи зберігаються як історія початкового аудиту, актуальний tracker — `MECHANICS_IMPLEMENTATION_TRACKER.md`.

## Виправлення та завершення P1

### Persistence / migrations
- Versioned JSON adapter з окремим schema marker.
- Міграція пише трансформований payload до підняття schema marker; identity migration не перепаковує legacy JSON.
- Future schema version та відсутній крок міграції не перезаписують початковий payload.
- Запис старішою версією блокується, якщо наявний schema marker належить майбутній версії.
- Classic v5 переведений на versioned persistence. Legacy v4/v3/v2 читаються як джерела міграції; старі ключі не видаляються.
- Додатково валідовано справжні календарні UTC-дати, структуру раундів та унікальність guesses.

### Daily rollover / round integrity
- UTC date boundary перевірено unit tests: 23:59:59.999Z належить попередній даті, 00:00:00.000Z — наступній; перевірено також offsets і DST.
- Shared `useUtcDateKey` інтегровано у Quotes, Abilities, Loading Screens: оновлення кожні 15 секунд і при поверненні вкладки у foreground. Classic оновлює день щохвилини.
- Duplicate guesses та guesses після завершення раунду заблоковані й покриті round-engine tests.

### Browser persistence QA
Додано `scripts/persistence-qa.mjs`, доступний через `npm run qa:persistence`.
Результат після останнього захисту schema write:
- 7/7 schema markers підтверджено.
- Історія спроб відновилась у 4/4 щоденних режимах після відкриття нової сторінки.
- 0 browser page errors.

## Підсумкові перевірки
- Unit tests: **66/66 PASS**, 13 test files.
- TypeScript + Vite production build: **PASS**.
- Основний Browser QA: **PASS**, 7/7 маршрутів; Classic 3/3 раунди; 6 неправильних відповідей без підказок; Enter submission; mobile 390/390; 0 page errors.
- Залишився warning про main JS chunk ~1.12 MB — залишено в P4.

## Статус
**P1 — ЗАВЕРШЕНО.** Наступний етап — P2: доведення механік кожного режиму. Дизайн/3D/графіка не змінювалися. Commit, push і deploy не виконувалися.

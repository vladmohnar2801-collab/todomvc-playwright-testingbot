# TodoMVC Playwright + TestingBot

Набір Playwright-тестів для демо TodoMVC: <https://demo.playwright.dev/todomvc/>.

## Вимоги

- Node.js 20 або новіший.
- Для локального запуску: браузер Chromium від Playwright.
- Для віддаленого запуску: обліковий запис TestingBot.

## Встановлення та локальна перевірка

```powershell
npm ci
npx playwright install chromium
npm test
```

Повторити кожен сценарій п'ять разів:

```powershell
npm run test:repeat
```

Додаткова евристична перевірка тестових файлів:

```powershell
node scripts/check-suite.mjs
```

## TestingBot

У Windows запустіть:

```powershell
npm run test:testingbot
```

Скрипт попросить ввести TestingBot key і secret у приховані поля PowerShell, встановить їх лише на час запуску та очистить після нього. Не додавайте credentials до файлів, Git чи повідомлень. Build автоматично має назву `certificate-ai-test-automation`.

На macOS/Linux задайте `TB_KEY`, `TB_SECRET` і `TB_BUILD=certificate-ai-test-automation` у середовищі поточного термінала, а тоді виконайте:

```sh
npx playwright test -c playwright.testingbot.config.ts
```

Grid-конфігурація запускає suite на Chrome/WIN11 і Firefox/LINUX із двома workers. У TestingBot перевірте, що сесії належать потрібному build, мають статус `passed` і присутні для обох конфігурацій.

## Тест-план

Вимоги й спостереження для чотирьох незалежних сценаріїв записані у [`specs/todomvc-test-plan.md`](specs/todomvc-test-plan.md).

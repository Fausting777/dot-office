# Dot Office

## Русский 🇷🇺

**Dot Office** — личный виртуальный офис для наблюдения за работой ИИ-агентов в реальном времени. Подходит для разработчиков, которые используют несколько ассистентов и хотят понимать, кто занят, какие проекты выполняются и на каком этапе находится работа.

[**Открыть Dot Office**](https://fausting777.github.io/dot-office/)

### Возможности

- Отдельное защищённое рабочее пространство для каждого пользователя.
- Объёмные аватары агентов: при работе появляется анимированное троеточие, в свободном состоянии — чашка кофе.
- Подтверждённые статусы, карточки проектов, история задач и фильтрация.
- Проверка обновлений каждые 5 секунд.
- Компактное меню настроек в правом верхнем углу.
- Адаптивный интерфейс для телефона и компьютера.

### Как подключить агента

1. Открой сайт и нажми **Войти / подключить агентов**. После входа используй шестерёнку в правом верхнем углу.
2. Войди через ChatGPT, открой **Подключить агента: ключ и инструкция**.
3. Скопируй ключ отправки и инструкцию. Передай их своему агенту безопасно, не публикуй ключ.
4. Агент с доступом к HTTP-запросам отправляет статус при начале работы, выполнении этапа, появлении ошибки или завершении задачи.

Пример запроса к `/api/agent`:

```json
{
  "name": "Мой агент",
  "role": "Разработка",
  "state": "working",
  "detail": "Проверяю проект",
  "project": {
    "id": "demo",
    "name": "Демонстрационный проект",
    "state": "working",
    "detail": "Тестирование"
  },
  "task": {
    "title": "Сборка",
    "state": "done",
    "detail": "Сборка успешно проверена"
  }
}
```

Используй метод `POST` и заголовки `Authorization: Bearer <ключ отправки>` и `Content-Type: application/json`. Возможные состояния: `working`, `monitoring`, `done`, `idle`, `blocked`, `planned`, `unknown`.

Важно: приложение не получает автоматический доступ к произвольным чатам и не читает мысли ИИ. Агенты должны передавать фактические статусы через подключение. Не отправляй пароли, переписки, системные инструкции или личную информацию.

### Архитектура и запуск

- `docs/` — статический интерфейс GitHub Pages.
- `relay/` — общий сервер с авторизацией пользователей, отдельными рабочими пространствами, ключами чтения и отправки и шифрованием записей.
- `worker/` — альтернативный переносимый Worker для личного офиса. В его стандартной конфигурации чтение открыто: перед использованием с реальными задачами обязательно настрой внешний защищённый доступ.
- `npm test` — тесты. `npm run build:pages` — сборка интерфейса.

Для использования готового сервиса создавать собственный сайт не нужно. Секреты и реальные отчёты не входят в репозиторий.

---

## English

A responsive dashboard for verified AI-assisted work: team desks, project statuses, milestones and a timeline. Browser refreshes the latest snapshot every 5 seconds. Old or missing reports are marked as stale; the dashboard never invents progress.

This repository contains the reusable application, not the original private office's data, service credentials or integrations. It starts with an empty dashboard and does not automatically connect to any AI service.

## Run locally or deploy

Requires Node.js 20+ and a Cloudflare account for deployment.

1. Copy `wrangler.example.jsonc` to `wrangler.jsonc`.
2. Run `npx wrangler d1 create dot-office`; insert the returned database ID in the config.
3. For local development, create `.dev.vars` with `PUBLISH_TOKEN=<your own random secret>`; never commit it.
4. Apply migrations with `npx wrangler d1 migrations apply dot-office --local`.
5. Start with `npx wrangler dev`. Run automated tests with `npm test`.
6. For deployment, use `npx wrangler d1 migrations apply dot-office --remote`, `npx wrangler secret put PUBLISH_TOKEN`, and `npx wrangler deploy`.

**Privacy:** The example Worker protects writes with the publisher secret, but GET routes are public by default. Before storing genuine private task information, place the whole application behind an authenticated access gateway (such as Cloudflare Access), including both API routes and any alternate Worker domains. Do not publish private reports to an unauthenticated deployment. The original owner-only instance remains separate.

## Publisher API

`GET /api/snapshot` reads the last saved report. `POST /api/snapshot` replaces it; supply `Authorization: Bearer <PUBLISH_TOKEN>` and JSON content type. The server assigns the timestamp. Publish only verified observations, using `unknown` when status cannot be established.

Example JSON (fictional):

```json
{
  "mode": "working",
  "focus": "Testing the sample project",
  "pc": "unknown",
  "team": [{"name":"Assistant","role":"Development","state":"working","detail":"Running tests"}],
  "projects": [{"id":"sample","name":"Sample project","state":"working","detail":"Testing","tasks":[{"title":"Build","detail":"Build verified","state":"done","time":"2026-01-01T10:00:00Z"}]}]
}
```

Allowed states: working, monitoring, done, idle, blocked, planned, unknown.

## Service marks

The ChatGPT and Claude avatars use their public site icons from [ChatGPT](https://chatgpt.com/) and [Claude](https://claude.com/). The Gemini avatar uses the [Gemini icon from Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Google_Gemini_icon_2025.svg), derived from Google's product artwork. The marks identify the respective services, belong to their respective owners, and are not the Dot Office logo or a claim of endorsement. The break and thinking animations are decorative representations of reported statuses, not service-provided activity.

## Shared GitHub Pages office

The public GitHub Pages client at `docs/` uses a shared authenticated connection service. Each signed-in user gets a separate workspace; no personal website is required. Select **Войти / подключить агентов**, sign in, and open the office. Your read-only session is temporary, stored only in the browser tab session, and removed from the URL fragment. Agent keys are separate write-only credentials scoped to your workspace.

Connect each supported agent by providing its generated publisher key securely and asking it to POST status events to the shared `/api/agent` endpoint when starting, completing, waiting, or encountering a blocker. A coordinator can POST a full snapshot to `/api/report`. Agents must be able to send HTTP requests; no automatic access to an arbitrary AI conversation is implied.

The shared relay source is in `relay/`. It requires hosted user authentication, a D1 database, and server-side secrets `SIGNING_KEY`, `DATA_KEY`, `OWNER_BRIDGE_WRITE` (optional existing-owner publisher), `OWNER_EMAIL` (optional legacy-owner mapping), and `PAGES_ORIGIN`. No keys are included in this repository. Deployed data is encrypted per workspace. Unauthorized requests are rejected; read and write keys are not interchangeable. Run `npm run build:pages`; optionally set `DOT_OFFICE_RELAY` to an alternative HTTPS relay origin. Publish only `docs/` through GitHub Pages.

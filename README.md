# JARVIS AI

Персональный голосовой ИИ-помощник.

## Что обновлено
- Веб-интерфейс показывает реальное состояние соединения с сервером.
- Service Worker использует новый кэш, чтобы браузер не держал старую версию сайта.
- Cloudflare Worker отдаёт диагностический ответ с версией сервера.
- Добавлена ручная публикация Worker через GitHub Actions.

## Публикация Cloudflare Worker
Workflow: **Actions → Deploy JARVIS Worker → Run workflow**.

Перед первым запуском добавьте в **Settings → Secrets and variables → Actions** два секрета:
- `CLOUDFLARE_API_TOKEN` — API-токен Cloudflare с правом редактирования Workers Scripts.
- `CLOUDFLARE_ACCOUNT_ID` — ID аккаунта Cloudflare.

Секрет `GEMINI_API_KEY` должен оставаться настроенным в Cloudflare Worker. Не публикуйте секретные значения в репозитории и не отправляйте их в чат.

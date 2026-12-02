# SPEC — Техническая спецификация AVTOMASTER PRO

## 1. Технологический стек
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + CSS-переменные (индустриальная тёмно-графитовая палитра с акцентом технического янтаря/оранжевого и стали)
- **Animations**: `motion` (`motion/react`) — scroll-triggered reveals, layout animations, spring drawers, micro-interactions
- **Icons**: `lucide-react`
- **Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`), управление инстансом через `neonctl` CLI
- **AI Providers**:
  - Google Gemini: `@google/genai` (модель `gemini-3.1-flash-lite`)
  - Groq: `groq-sdk` (модель `llama-3.3-70b-versatile`)
- **Telegram**: Telegram Bot HTTP API + Telegram WebApp SDK (`https://telegram.org/js/telegram-web-app.js`) + HMAC-SHA256 валидация `initData`
- **Testing & Quality**: ESLint, TypeScript (`tsc --noEmit`), Playwright (`@playwright/test`)

## 2. Архитектура данных (Neon PostgreSQL)

### `site_content`
| Колонка | Тип | Описание |
|---|---|---|
| `key` | `TEXT PRIMARY KEY` | Ключ секции (`hero`, `contacts`, `promo`, `about`) |
| `data` | `JSONB NOT NULL` | Структурированный JSON контента |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Время обновления |

### `services`
| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | ID услуги |
| `category` | `TEXT NOT NULL` | Категория (`ТО и масла`, `Двигатель и КПП`, `Ходовая и тормоза`, `Автоэлектрика`, `Диагностика и чип`) |
| `title` | `TEXT NOT NULL` | Название услуги |
| `description` | `TEXT NOT NULL` | Краткое описание |
| `price_uzs` | `INTEGER NOT NULL` | Цена от, в узбекских сумах |
| `duration` | `TEXT NOT NULL` | Ориентировочное время (`45 мин`, `2 часа`) |
| `is_popular` | `BOOLEAN DEFAULT FALSE` | Выделение популярной услуги |
| `sort_order` | `INTEGER DEFAULT 0` | Порядок сортировки |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Время обновления |

### `qa_entries`
| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | ID записи |
| `question` | `TEXT NOT NULL` | Вопрос пользователя |
| `normalized_question` | `TEXT NOT NULL` | Нормализованная строка для быстрого поиска |
| `answer` | `TEXT NOT NULL` | Ответ ассистента / администратора |
| `keywords` | `TEXT[] DEFAULT '{}'` | Ключевые слова для сопоставления |
| `source` | `TEXT NOT NULL DEFAULT 'admin'` | `'admin'` или `'ai'` |
| `model` | `TEXT` | Модель ИИ (если сгенерировано агентом) |
| `is_active` | `BOOLEAN DEFAULT TRUE` | Активна ли запись для выдачи |
| `created_at` | `TIMESTAMPTZ DEFAULT NOW()` | Создано |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Обновлено |

### `chat_messages`
| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | ID сообщения |
| `session_id` | `TEXT NOT NULL` | Идентификатор клиентской сессии |
| `role` | `TEXT NOT NULL` | `'user'` \| `'assistant'` |
| `content` | `TEXT NOT NULL` | Текст сообщения |
| `source` | `TEXT` | `'database'` \| `'gemini'` \| `'groq'` \| `'user'` |
| `qa_entry_id` | `INTEGER REFERENCES qa_entries(id) ON DELETE SET NULL` | Связь с записью Q&A |
| `is_edited` | `BOOLEAN DEFAULT FALSE` | Признак редактирования |
| `created_at` | `TIMESTAMPTZ DEFAULT NOW()` | Создано |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Обновлено |

### `feedback_submissions`
| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | ID заявки |
| `name` | `TEXT NOT NULL` | Имя клиента |
| `phone` | `TEXT NOT NULL` | Телефон в формате `+998 (XX) XXX-XX-XX` |
| `car_model` | `TEXT` | Марка и модель авто |
| `service_interest` | `TEXT` | Выбранная услуга |
| `message` | `TEXT` | Комментарий |
| `source` | `TEXT DEFAULT 'web'` | `'web'` \| `'telegram_mini_app'` |
| `telegram_user_id` | `TEXT` | ID пользователя Telegram (если из Mini App) |
| `telegram_sent` | `BOOLEAN DEFAULT FALSE` | Отправлено ли в бота |
| `status` | `TEXT DEFAULT 'new'` | `'new'` \| `'in_progress'` \| `'done'` |
| `created_at` | `TIMESTAMPTZ DEFAULT NOW()` | Создано |

### `app_settings`
| Колонка | Тип | Описание |
|---|---|---|
| `key` | `TEXT PRIMARY KEY` | Настройка (`ai_provider`, etc.) |
| `value` | `TEXT NOT NULL` | Значение (`gemini` \| `groq`) |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Обновлено |

## 3. API-маршруты

- `GET /api/health` — статус приложения и БД.
- `GET /api/content` — получение контента сайта и активных услуг (с fallback на дефолтные данные, если БД ещё не инициализирована).
- `POST /api/assistant/ask` — отправка вопроса ассистенту:
  1. Сохраняет `user` сообщение в `chat_messages`.
  2. Ищет в `qa_entries` (точное/нормализованное совпадение + оценка пересечения ключевых слов / токенов с порогом релевантности).
  3. Если найдено — возвращает ответ из `qa_entries` (`source: 'database'`).
  4. Если не найдено — вызывает `gemini-3.1-flash-lite` или Groq (согласно `app_settings.ai_provider`), сохраняет новый вопрос+ответ в `qa_entries` (`source: 'ai'`) и в `chat_messages`, возвращает пользователю.
- `GET /api/chat/messages?sessionId=...` — история сообщений сессии.
- `PATCH /api/chat/messages/[id]` — редактирование текста сообщения (если `role === 'user'` и передан `regenerate: true`, заново запускает поиск/ИИ для связанного ответа).
- `DELETE /api/chat/messages/[id]` — удаление сообщения из БД.
- `POST /api/feedback` — валидация телефона `+998`, сохранение в `feedback_submissions`, отправка сообщения через `TELEGRAM_BOT_TOKEN` в `TELEGRAM_ADMIN_CHAT_ID`.
- `POST /api/telegram/webhook` — webhook Telegram-бота (обработка `/start`, кнопка запуска Mini App `/tg`).
- `POST /api/admin/auth` & `DELETE /api/admin/auth` & `GET /api/admin/auth` — авторизация в админ-панели через подписанную httpOnly cookie.
- `PUT /api/admin/content` — обновление секций `site_content`.
- `POST /api/admin/services`, `PATCH /api/admin/services/[id]`, `DELETE /api/admin/services/[id]` — CRUD услуг и цен в сумах.
- `GET /api/admin/qa`, `POST /api/admin/qa`, `PATCH /api/admin/qa/[id]`, `DELETE /api/admin/qa/[id]` — CRUD базы знаний Q&A.
- `GET /api/admin/messages`, `PATCH /api/admin/messages/[id]`, `DELETE /api/admin/messages/[id]` — модерация/редактирование/удаление сообщений чата.
- `GET /api/admin/feedback`, `PATCH /api/admin/feedback/[id]`, `DELETE /api/admin/feedback/[id]` — управление заявками обратной связи.
- `GET /api/admin/settings`, `PUT /api/admin/settings` — переключение провайдера ИИ (`gemini` / `groq`).

## 4. Форматы локализации (Узбекистан)
- **Валюта**: целые числа в `UZS`, форматирование с разделителем разрядов пробелом и суффиксом `сум` (например, `350 000 сум`).
- **Телефоны**: регулярное выражение `^\+998\s?\(?\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$`, авто-маска в полях ввода `+998 (XX) XXX-XX-XX`.

## 5. Переменные окружения (`.env.local`)
- `DATABASE_URL` — строка подключения Neon PostgreSQL (получается через `neonctl`)
- `GEMINI_API_KEY` — ключ Google Gemini API (для `gemini-3.1-flash-lite`)
- `GROQ_API_KEY` — ключ Groq API
- `AI_PROVIDER` — `gemini` (по умолчанию) или `groq`
- `ADMIN_PASSWORD` — пароль для входа в `/admin` (по умолчанию задаётся безопасный dev-пароль в `.env.example`)
- `ADMIN_SESSION_SECRET` — секрет подписи cookie сессии админа
- `TELEGRAM_BOT_TOKEN` — токен Telegram-бота (единый для Mini App и уведомлений обратной связи)
- `TELEGRAM_ADMIN_CHAT_ID` — ID чата/группы для доставки заявок с сайта
- `NEXT_PUBLIC_APP_URL` — публичный HTTPS URL приложения (для кнопки Mini App в боте)

# UI-тесты Testboard

Два обязательных сценария практики по архитектуре реализованы в [tests/practice/login.spec.js](tests/practice/login.spec.js).

- Гость отправляет пустую форму входа и видит ошибки «Email обязателен» и «Пароль обязателен».
- Пользователь входит через API, открывает профиль через меню и видит email своего учебного аккаунта.

В `pages/` находятся локаторы и действия страниц. Фикстура `authedPage` из `fixtures/auth.fixture.js` использует `helpers/auth.js` для получения сессии и записи её в localStorage до открытия страницы. Адрес стенда и учётные данные загружает `configs/environment.js`.

## Запуск

Установите Node.js 22.15 или новее. Из корня репозитория выполните:

```bash
npm ci
npx playwright install chromium
```

Для теста профиля скопируйте `.env.example` в `.env` и заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` данными существующего аккаунта Testboard. Гостевой тест можно запустить без этого файла.

```bash
npm test -- tests/practice -g "Пустая форма"
npm test -- tests/practice -g "Вход через API"
npm test -- tests/practice --repeat-each=3
npm run report
```

## Задания курса

- [Первая практика](docs/01-first-test.md)
- [Архитектура UI-тестов](docs/02-architecture.md)
- [Лабораторная работа](docs/03-laboratory.md)

import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/trello',
  source: 'https://developer.atlassian.com/cloud/trello/guides/rest-api/webhooks/',
  example: `curl -I http://127.0.0.1:3000/hooks/trello`,
  setupExample: `{
  "description": "Local board test",
  "callbackURL": "https://tunnel.example/hooks/trello",
  "idModel": "YOUR_BOARD_ID"
}`,
  en: {
    intro: "Trello checks the callback before saving a subscription. An endpoint that accepts card updates can still fail registration if it only supports POST. Test the two methods separately.",
    prerequisite: "A Trello API client authorized for a test board, its board ID and two lists containing at least one sample card.",
    prepare: {
      name: "Answer the reachability check",
      text: "Handle `HEAD` on the exact callback path with status 200 and no body. Accept POST at the same path for signed events. Run this local check. A 405 usually means the framework did not create a HEAD route automatically."
    },
    configure: {
      name: "Register the board ID",
      text: "Repeat the HEAD check with the public address. Use your authenticated Trello client to POST to `/1/webhooks` with the fields below. Replace both example values. Store the returned webhook ID so you can delete it after the experiment."
    },
    test: {
      name: "Move one card",
      text: "Validate `X-Trello-Webhook` using the application secret, original body and exact registered callback URL. Move a card into the second list. Inspect `action.type` and the list changes under `action.data`, then acknowledge the request."
    },
    troubleshoot: {
      name: "Resolve a validation error",
      text: "If registration fails, check whether a trailing slash or login middleware turned HEAD into a redirect. If registration works but signatures fail, compare the callback string byte for byte with the public URL, including its trailing slash."
    },
  },
  ru: {
    intro: "Перед сохранением подписки Trello проверяет адрес. Сервер может принимать обновления карточек, но не пройти регистрацию, если поддерживает только POST. Проверьте оба метода отдельно.",
    prerequisite: "Клиент Trello API с доступом к тестовой доске, идентификатор доски и два списка хотя бы с одной пробной карточкой.",
    prepare: {
      name: "Ответьте на проверочный запрос",
      text: "На точном пути обработчика отвечайте на `HEAD` кодом 200 без тела. На том же пути принимайте POST с подписанными событиями. Выполните проверку ниже. Код 405 обычно означает, что фреймворк не создал маршрут HEAD автоматически."
    },
    configure: {
      name: "Зарегистрируйте доску",
      text: "Повторите HEAD для публичного адреса. В авторизованном клиенте Trello выполните POST на `/1/webhooks` с полями из примера. Замените адрес и идентификатор доски своими. Сохраните идентификатор вебхука для удаления после проверки."
    },
    test: {
      name: "Переместите карточку",
      text: "Проверьте `X-Trello-Webhook` с помощью секрета приложения, исходного тела и точного адреса из подписки. Переместите карточку во второй список. Посмотрите `action.type` и изменения списка в `action.data`, затем подтвердите приём."
    },
    troubleshoot: {
      name: "Исправьте ошибку проверки",
      text: "Если регистрация не проходит, убедитесь, что завершающий слеш или страница входа не превращает HEAD в редирект. При ошибке подписи сравните строку адреса с публичным URL из подписки вплоть до последнего слеша."
    },
  },
} satisfies ServiceContent

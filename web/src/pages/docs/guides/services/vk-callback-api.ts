import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/vk/callback',
  source: 'https://github.com/VKCOM/vk-php-sdk#callback-api',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"type":"confirmation","group_id":42,"secret":"invalid"}' \
  http://127.0.0.1:3000/vk/callback`,
  en: {
    intro: "VK sends a confirmation request when you add a server. The reply required for that request differs from the acknowledgement for new messages. Handle both on the same POST route.",
    prerequisite: "A VK community you manage, community messages enabled, a confirmation string and a separate secret key for the server.",
    prepare: {
      name: "Check the community ID",
      text: "Read `group_id`, `secret` and `type` from JSON. Check the group and configured secret before returning any confirmation value. This sample has an invalid secret. Confirm that the handler refuses it without revealing the confirmation string."
    },
    configure: {
      name: "Confirm the community server",
      text: "Open **Manage → API usage → Callback API** in the community. Enter the HTTPS address and the same secret key. For a valid `confirmation` request respond with the exact confirmation string as plain text. Click Confirm."
    },
    test: {
      name: "Enable incoming messages",
      text: "Select new incoming messages in the server’s event types. Send a private test message to the community. Check that `message_new` reached the handler. Acknowledge accepted events with HTTP 200 and the plain text `ok` before doing slow bot work."
    },
    troubleshoot: {
      name: "Check a rejected confirmation",
      text: "Inspect the response body locally. A JSON string adds quotes and a template can add HTML. Return only the expected characters. A community access token for API calls is a different credential and must never be returned."
    },
  },
  ru: {
    intro: "При добавлении сервера ВКонтакте отправляет запрос подтверждения. На него и на новые сообщения нужны разные ответы. Обработайте оба варианта по одному адресу POST.",
    prerequisite: "Сообщество ВКонтакте с правами администратора и включёнными сообщениями, строка подтверждения и отдельный секретный ключ сервера.",
    prepare: {
      name: "Проверьте идентификатор сообщества",
      text: "Из JSON прочитайте `group_id`, `secret` и `type`. Проверьте группу и настроенный секрет до выдачи строки подтверждения. В примере неверный секрет. Убедитесь, что сервер отклоняет запрос и не раскрывает строку."
    },
    configure: {
      name: "Подтвердите сервер сообщества",
      text: "В сообществе откройте **Управление → Работа с API → Callback API**. Укажите адрес HTTPS и тот же секретный ключ. На корректное событие `confirmation` возвращайте выданную ВКонтакте строку обычным текстом. Нажмите «Подтвердить»."
    },
    test: {
      name: "Включите входящие сообщения",
      text: "В типах событий сервера выберите входящие сообщения. Напишите сообществу с тестового аккаунта. Убедитесь, что обработчик получил `message_new`. На принятые события отвечайте HTTP 200 с текстом `ok` до запуска долгой обработки."
    },
    troubleshoot: {
      name: "Если сервер не подтверждается",
      text: "Проверьте тело ответа локально. JSON-строка добавляет кавычки, а шаблон может добавить HTML. Верните только ожидаемые символы. Токен доступа сообщества нужен для вызовов API, его нельзя возвращать в ответе."
    },
  },
} satisfies ServiceContent

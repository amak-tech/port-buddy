import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/notion',
  source: 'https://developers.notion.com/reference/webhooks',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{}' \
  http://127.0.0.1:3000/hooks/notion`,
  en: {
    intro: "Notion sends the initial token to your server. You enter it in the integration settings. Later, your server uses the same value to authenticate updates when someone edits a page.",
    prerequisite: "A Notion integration, a scratch page shared with it and a local JSON receiver. Keep verification values out of shared logs.",
    prepare: {
      name: "Separate setup from event handling",
      text: "Prepare a POST route that can receive a one-time `verification_token` during setup. Inspect it privately in a debugger and acknowledge the request. An empty object like the probe below should never replace an existing token or trigger a page update."
    },
    configure: {
      name: "Verify the subscription",
      text: "In the integration’s **Webhooks** tab create a subscription for the public URL and select `page.content_updated`. Paste the received token into the verification dialog. If the first delivery was missed, request a new token with the tunnel running."
    },
    test: {
      name: "Edit a paragraph",
      text: "Close the setup path for new tokens. Check `X-Notion-Signature` against the raw request using the verified token. Edit a paragraph on the connected page. Match the event’s entity ID to your test page and fetch the updated content through the API when needed."
    },
    troubleshoot: {
      name: "Allow for grouped edits",
      text: "Several keystrokes can produce a single notification. Wait a minute or two before retrying. If the subscription is verified but silent, check the integration’s access to this exact page and the selected event type."
    },
  },
  ru: {
    intro: "Notion отправляет первый токен вашему серверу. Его нужно ввести в настройках интеграции. Затем сервер использует этот же токен для проверки уведомлений о правках страницы.",
    prerequisite: "Интеграция Notion, доступная ей тестовая страница и локальный обработчик JSON. Не записывайте секретные значения в общий журнал.",
    prepare: {
      name: "Разделите настройку и приём событий",
      text: "Подготовьте маршрут POST для однократного приёма `verification_token` во время настройки. Посмотрите значение в локальном отладчике и подтвердите приём. Пустой объект из примера не должен менять сохранённый токен или запускать обработку страницы."
    },
    configure: {
      name: "Подтвердите подписку",
      text: "На вкладке **Webhooks** интеграции создайте подписку на публичный URL и выберите `page.content_updated`. Вставьте полученный токен в окно подтверждения. Если первый запрос потерялся, запросите токен повторно при работающем туннеле."
    },
    test: {
      name: "Измените текст страницы",
      text: "Запретите приём новых токенов. Проверяйте `X-Notion-Signature` по исходному телу и подтверждённому токену. Отредактируйте абзац на подключённой странице. Сверьте идентификатор сущности из события с тестовой страницей. Если нужен новый текст, запросите его через API."
    },
    troubleshoot: {
      name: "Учтите объединение правок",
      text: "Несколько правок могут прийти одним уведомлением. Подождите минуту или две. Если подписка подтверждена, а событий нет, проверьте тип события и доступ интеграции именно к этой странице."
    },
  },
} satisfies ServiceContent

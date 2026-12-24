import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/zoom',
  source: 'https://developers.zoom.us/docs/api/webhooks/',
  example: `const { createHmac } = require('node:crypto')
const { plainToken } = req.body.payload
const encryptedToken = createHmac('sha256', process.env.ZOOM_WEBHOOK_SECRET)
  .update(plainToken)
  .digest('hex')
res.status(200).json({ plainToken, encryptedToken })`,
  en: {
    intro: "Zoom validates the subscriber before forwarding meeting events and can check it again later. Keep the validation handler alongside the normal event handler for the lifetime of the subscription.",
    prerequisite: "A Zoom app with event subscription access, its webhook secret token and a host account for a private test meeting.",
    prepare: {
      name: "Prepare the validation response",
      text: "Verify Zoom’s request timestamp and `x-zm-signature` using the secret token and raw body. For `endpoint.url_validation` read `payload.plainToken`. Use the standard Node.js crypto module as shown inside your validated handler. The digest is lowercase hex."
    },
    configure: {
      name: "Validate the endpoint",
      text: "In your app’s **Event Subscriptions**, add the full address, select the meeting started event for the intended account and click **Validate**. Return the two fields as JSON with status 200 within three seconds. Save the subscription."
    },
    test: {
      name: "Start a test meeting",
      text: "Activate or install the app for the host as required. Start a new meeting and check for `meeting.started`. Verify its signature, return 200 or 204 promptly and inspect just the event name and timestamp."
    },
    troubleshoot: {
      name: "Separate the two signatures",
      text: "A valid incoming signature does not supply `encryptedToken`. Compute that response from the plain token alone. Check that you used the webhook secret for this environment and sent JSON instead of a quoted JSON string."
    },
  },
  ru: {
    intro: "Zoom проверяет адрес подписки до отправки событий встреч и может повторить проверку позже. Оставьте обработку проверочных запросов включённой на весь срок подписки.",
    prerequisite: "Приложение Zoom с доступом к подпискам, секретный токен вебхука и аккаунт организатора для закрытой тестовой встречи.",
    prepare: {
      name: "Подготовьте ответ на проверку",
      text: "Проверьте время запроса и `x-zm-signature` по секретному токену и исходному телу. Для `endpoint.url_validation` прочитайте `payload.plainToken`. После проверки запроса используйте стандартный модуль Node.js из примера. Результат передаётся в виде шестнадцатеричной строки в нижнем регистре."
    },
    configure: {
      name: "Подтвердите адрес",
      text: "В **Event Subscriptions** добавьте полный URL, выберите событие начала встречи для нужного аккаунта и нажмите **Validate**. В течение трёх секунд верните оба поля как JSON со статусом 200. Сохраните подписку."
    },
    test: {
      name: "Запустите тестовую встречу",
      text: "Активируйте или установите приложение для организатора. Начните новую встречу и найдите `meeting.started`. Проверьте подпись, быстро верните 200 или 204 и посмотрите только имя и время события."
    },
    troubleshoot: {
      name: "Различайте две проверки",
      text: "Верная подпись входящего запроса ещё не даёт `encryptedToken`. Для его расчёта передайте в HMAC только исходный plainToken. Проверьте секрет вебхука для текущего окружения и убедитесь, что отправляете объект JSON без лишних кавычек."
    },
  },
} satisfies ServiceContent

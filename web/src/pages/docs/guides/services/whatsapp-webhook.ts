import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/whatsapp',
  source: 'https://developers.facebook.com/docs/graph-api/webhooks/getting-started/',
  example: String.raw`curl -i 'http://127.0.0.1:3000/hooks/whatsapp?hub.mode=subscribe&hub.verify_token=invalid&hub.challenge=42'`,
  en: {
    intro: "The same callback URL handles two different methods. A browser request can test the GET route, but only an actual delivery exercises your message parser and POST signature check.",
    prerequisite: "A Meta app configured for WhatsApp, access to a test number, a private verify token you choose and the app secret.",
    prepare: {
      name: "Test the rejection path",
      text: "For GET, require `hub.mode` equal to `subscribe` and match `hub.verify_token` to the configured value. Return `hub.challenge` unchanged as plain text on success. Reject this intentionally invalid token. Never put the app secret into this URL."
    },
    configure: {
      name: "Verify the callback",
      text: "In the WhatsApp webhook settings enter the callback URL and your verify token. Verify and save. Subscribe to the `messages` field and confirm the app is subscribed to the WhatsApp Business Account that owns the number."
    },
    test: {
      name: "Inspect a test message",
      text: "Validate `X-Hub-Signature-256` with the app secret and raw POST body before parsing. Send a message from an allowed test phone. Walk through `entry` and `changes` to find `value.messages`. Record only the message ID and acknowledge with 200."
    },
    troubleshoot: {
      name: "Handle status notifications",
      text: "A valid callback can have `value.statuses` instead of `value.messages`. Route those updates separately. If verification works but every POST is rejected, check that the verifier uses the app secret rather than the verify token chosen for GET."
    },
  },
  ru: {
    intro: "Один адрес принимает два разных метода. Запрос из браузера помогает проверить GET. Для проверки подписи POST и разбора сообщения нужна доставка события от Meta.",
    prerequisite: "Приложение Meta с WhatsApp, доступ к тестовому номеру, придуманный вами закрытый verify token и секрет приложения.",
    prepare: {
      name: "Проверьте отказ при неверном токене",
      text: "Для GET проверьте, что `hub.mode` равен `subscribe`, а `hub.verify_token` совпадает с заданным значением. При успехе верните `hub.challenge` без изменений обычным текстом. Пример с неверным токеном должен получить отказ. Не передавайте секрет приложения в URL."
    },
    configure: {
      name: "Подтвердите адрес",
      text: "В настройках вебхука WhatsApp укажите адрес и verify token. Подтвердите и сохраните. Подпишитесь на поле `messages` и проверьте подписку приложения на аккаунт WhatsApp Business, которому принадлежит номер."
    },
    test: {
      name: "Найдите тестовое сообщение",
      text: "До разбора POST проверьте `X-Hub-Signature-256` по секрету приложения и исходному телу. Отправьте сообщение с разрешённого тестового телефона. В массивах `entry` и `changes` найдите `value.messages`. Запишите только ID сообщения и ответьте кодом 200."
    },
    troubleshoot: {
      name: "Обработайте статусы",
      text: "Корректное событие может содержать `value.statuses` вместо `value.messages`. Обрабатывайте статусы отдельно. Если адрес подтверждён, но все POST отклоняются, проверьте, что для подписи используется секрет приложения, а не токен проверки GET."
    },
  },
} satisfies ServiceContent

import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/slack/events',
  source: 'https://docs.slack.dev/apis/events-api/using-http-request-urls/',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"type":"url_verification","challenge":"demo"}' \
  http://127.0.0.1:3000/slack/events`,
  en: {
    intro: "A green check beside the Request URL only confirms the handshake. To test permissions and event delivery too, mention the bot in a private test channel where it is a member.",
    prerequisite: "A Slack app with HTTP event delivery, its Signing Secret and permission to install it in a test workspace.",
    prepare: {
      name: "Verify before echoing",
      text: "Configure the Slack SDK with the Signing Secret. Preserve the original POST body and validate the timestamp and `X-Slack-Signature`. For verified `url_verification` requests return the received `challenge` as plain text with status 200. The unsigned sample below should be refused."
    },
    configure: {
      name: "Subscribe to mentions",
      text: "In **Event Subscriptions**, enable events and paste the full Request URL. After it is verified, add `app_mention` under bot events. Save and reinstall the app if Slack asks you to approve the `app_mentions:read` scope."
    },
    test: {
      name: "Mention the bot once",
      text: "Invite the bot to the channel and send a message starting with its mention. Expect an `event_callback` envelope with `event.type` set to `app_mention`. Acknowledge promptly and queue the reply separately."
    },
    troubleshoot: {
      name: "Avoid duplicate replies",
      text: "When one mention triggers multiple replies, compare `event_id` and inspect the `X-Slack-Retry-Num` header. Slack retries slow deliveries. Record the event ID before scheduling a second response and check how long acknowledgement took."
    },
  },
  ru: {
    intro: "Зелёная отметка у Request URL подтверждает только проверку адреса. Чтобы проверить права и доставку событий, упомяните бота в закрытом тестовом канале, куда вы его добавили.",
    prerequisite: "Приложение Slack с доставкой событий по HTTP, Signing Secret и разрешение установить приложение в тестовое рабочее пространство.",
    prepare: {
      name: "Проверьте отправителя до ответа",
      text: "Настройте Slack SDK с Signing Secret. Сохраните исходное тело POST и проверьте время и `X-Slack-Signature`. На подтверждённый запрос `url_verification` верните значение `challenge` обычным текстом с кодом 200. Неподписанный пример ниже должен быть отклонён."
    },
    configure: {
      name: "Подпишитесь на упоминания",
      text: "В разделе **Event Subscriptions** включите события и вставьте полный Request URL. После подтверждения добавьте `app_mention` в список событий бота. Сохраните изменения и переустановите приложение, если Slack запросит разрешение `app_mentions:read`."
    },
    test: {
      name: "Упомяните бота один раз",
      text: "Пригласите бота в канал и начните сообщение с упоминания бота. Ожидайте запрос `event_callback` с полем `event.type` равным `app_mention`. Сразу подтвердите приём и отдельно поставьте ответ в очередь."
    },
    troubleshoot: {
      name: "Исключите повторные ответы",
      text: "Если на одно упоминание приходит несколько ответов, сравните `event_id` и проверьте заголовок `X-Slack-Retry-Num`. Slack повторяет медленные запросы. Запоминайте идентификатор события и измерьте время до подтверждения."
    },
  },
} satisfies ServiceContent

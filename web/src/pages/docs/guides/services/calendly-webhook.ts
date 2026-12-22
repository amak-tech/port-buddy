import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/calendly',
  source: 'https://developer.calendly.com/docs/webhooks/overview',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"event":"invitee.created"}' \
  http://127.0.0.1:3000/hooks/calendly`,
  en: {
    intro: "A signed sample exercises both the HTTPS route and the signature check. Once that works, test the subscription scope separately to see whose bookings reach your calendar integration.",
    prerequisite: "Access to the Calendly Webhooks tab and a test receiver that will not send invitations or customer emails.",
    prepare: {
      name: "Install the test signing key",
      text: "Copy the test signing key from the endpoint tester into the local app’s secret settings. Verify the timestamp and signature in `Calendly-Webhook-Signature` against the original body before reading booking details. Confirm the unsigned example below is rejected."
    },
    configure: {
      name: "Select a sample booking",
      text: "In the Webhooks tab enter your callback URL and select `invitee.created`. Open **View sample payload**. Locate the event name and `payload.uri` so you know which fields to look for in the debugger."
    },
    test: {
      name: "Send a signed event",
      text: "Click **Send signed test event**. Expect a 2xx result and one accepted booking event. Repeat with `invitee.canceled` and check that the cancellation follows a different code path without creating a new booking."
    },
    troubleshoot: {
      name: "Check a quiet subscription",
      text: "A passing test does not create a subscription. For a real test booking, configure a subscription with its own signing key, event list and scope. A user-scoped subscription only covers that user. Never substitute the tester key for the subscription key."
    },
  },
  ru: {
    intro: "Подписанный пример позволяет проверить маршрут HTTPS и подпись запроса. Затем отдельно проверьте область подписки, чтобы понять, чьи бронирования поступают в интеграцию.",
    prerequisite: "Доступ к вкладке Webhooks в Calendly и тестовый обработчик с отключённой отправкой приглашений и писем клиентам.",
    prepare: {
      name: "Настройте тестовый ключ",
      text: "Скопируйте тестовый ключ из инструмента проверки в секретные настройки приложения. До чтения данных брони проверьте время и подпись из `Calendly-Webhook-Signature` по исходному телу. Убедитесь, что обработчик отклоняет неподписанный пример."
    },
    configure: {
      name: "Выберите пример бронирования",
      text: "На вкладке Webhooks введите адрес обработчика и выберите `invitee.created`. Нажмите **View sample payload**. Найдите имя события и `payload.uri`, чтобы затем сверить их в отладчике."
    },
    test: {
      name: "Отправьте подписанное событие",
      text: "Нажмите **Send signed test event**. Проверьте код 2xx и одно принятое событие бронирования. Повторите с `invitee.canceled` и убедитесь, что отмена обрабатывается отдельно и не создаёт новую запись."
    },
    troubleshoot: {
      name: "Если настоящие события не приходят",
      text: "Успешный тест не создаёт подписку. Для пробной записи через календарь настройте подписку с собственным ключом, списком событий и областью действия. Область `user` охватывает только выбранного пользователя. Не подменяйте ключ подписки тестовым ключом."
    },
  },
} satisfies ServiceContent

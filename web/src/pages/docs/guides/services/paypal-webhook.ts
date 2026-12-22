import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/paypal',
  source: 'https://developer.paypal.com/api/rest/webhooks/simulator/',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"id":"DEMO-42","event_type":"PAYMENT.CAPTURE.COMPLETED"}' \
  http://127.0.0.1:3000/hooks/paypal`,
  en: {
    intro: "The PayPal simulator sends a sample event without a buyer or a sale. Use an isolated listener to check routing and payload handling before switching to an actual sandbox app.",
    prerequisite: "Access to the PayPal developer dashboard and an isolated test listener with no access to orders, balances or fulfillment systems.",
    prepare: {
      name: "Build a diagnostic listener",
      text: "Read `event_type` and the event ID from JSON, discard the body and return a 2xx status. Use the small local fixture to check the parser. It is unsigned and carries no evidence of payment. Never connect this diagnostic route to a production order handler."
    },
    configure: {
      name: "Queue a simulated capture",
      text: "Open **Webhooks Simulator**. Enter the full HTTPS URL on its default port 443. Choose `PAYMENT.CAPTURE.COMPLETED` and click **Send Test**. Keep the receiver running while PayPal queues the message."
    },
    test: {
      name: "Compare the event envelope",
      text: "Compare the simulator result and the received `event_type`. Distinguish the top-level event ID from `resource.id`, which identifies the simulated capture. Send a new sample if you need another delivery."
    },
    troubleshoot: {
      name: "Know the simulator limits",
      text: "Mock events have no app history and cannot be verified through PayPal’s postback verification endpoint. For signature testing follow PayPal’s simulator-specific instructions. For end-to-end testing register a separate sandbox webhook and verify its deliveries using the real sandbox webhook ID."
    },
  },
  ru: {
    intro: "Симулятор PayPal отправляет пример события без покупателя и продажи. Проверьте маршрут и разбор данных на отдельном обработчике, прежде чем переходить к приложению в песочнице.",
    prerequisite: "Доступ к кабинету разработчика PayPal и отдельный тестовый обработчик без доступа к заказам, балансам и отправке товаров.",
    prepare: {
      name: "Подготовьте диагностический обработчик",
      text: "Прочитайте `event_type` и ID события из JSON, отбросьте тело и ответьте кодом 2xx. Проверьте разбор локальным примером. Он не подписан и не подтверждает платёж. Такой диагностический маршрут нельзя подключать к обработчику настоящих заказов."
    },
    configure: {
      name: "Отправьте пример завершённого платежа",
      text: "Откройте **Webhooks Simulator**. Укажите полный адрес HTTPS со стандартным портом 443. Выберите `PAYMENT.CAPTURE.COMPLETED` и нажмите **Send Test**. Не выключайте обработчик, пока PayPal отправляет сообщение из очереди."
    },
    test: {
      name: "Сравните поля события",
      text: "Сверьте результат в симуляторе с полученным `event_type`. Отличайте ID события на верхнем уровне от `resource.id`, который относится к имитации платежа. Для повторной проверки отправьте новый пример."
    },
    troubleshoot: {
      name: "Учитывайте ограничения симулятора",
      text: "Примеры симулятора не попадают в историю приложения и не проходят проверку через API обратной верификации PayPal. Для проверки подписи следуйте инструкции симулятора. Для полного теста создайте отдельный вебхук приложения в песочнице и проверяйте уведомления с его настоящим ID."
    },
  },
} satisfies ServiceContent

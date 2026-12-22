import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/yookassa',
  source: 'https://yookassa.ru/developers/using-api/webhooks',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"event":"payment.succeeded","object":{"id":"demo-42"}}' \
  http://127.0.0.1:3000/hooks/yookassa`,
  en: {
    intro: "A browser returning to the checkout page and a server receiving payment status are separate events. Test the server callback with a test shop even if the browser redirect already works.",
    prerequisite: "A YooKassa test shop, its test API credentials and a local order with a known amount and currency. Keep the live shop disconnected.",
    prepare: {
      name: "Check an unknown payment",
      text: "Accept JSON via POST and read `event` and `object.id`. Treat the notification as a prompt to check the payment through the authenticated API. Submit this fictional ID locally and confirm the handler leaves the order unpaid."
    },
    configure: {
      name: "Select HTTP notifications",
      text: "In the test shop’s **HTTP notifications** settings paste the full HTTPS address. Keep the default public port 443 and subscribe to `payment.succeeded`. Save. Configure the browser return URL separately in your checkout flow."
    },
    test: {
      name: "Complete a test checkout",
      text: "Use a test payment method. Fetch the payment with the test shop credentials. Check the status, test flag, amount, currency and link to the intended order. Persist the event safely and acknowledge receipt with HTTP 200."
    },
    troubleshoot: {
      name: "Account for two-stage payments",
      text: "If the payment is `waiting_for_capture`, a success notification is premature. Check the capture setting and finish the test flow in the sandbox. Deduplicate by payment ID and event so a retry cannot process the same success twice."
    },
  },
  ru: {
    intro: "Возврат покупателя на сайт и уведомление сервера о платеже происходят независимо. Проверьте доставку в тестовом магазине, даже если перенаправление после оплаты уже работает.",
    prerequisite: "Тестовый магазин ЮKassa, его тестовые ключи API и локальный заказ с известной суммой и валютой. Рабочий магазин не подключайте.",
    prepare: {
      name: "Проверьте неизвестный платёж",
      text: "Принимайте JSON методом POST. Извлеките `event` и `object.id`. Уведомление служит поводом запросить платёж через авторизованный API. Передайте вымышленный ID из примера и убедитесь, что заказ остаётся неоплаченным."
    },
    configure: {
      name: "Включите HTTP-уведомления",
      text: "В настройках **HTTP-уведомлений** тестового магазина укажите полный адрес HTTPS. Оставьте внешний порт 443 и выберите `payment.succeeded`. Сохраните настройки. Адрес возврата покупателя задайте отдельно при создании платежа."
    },
    test: {
      name: "Проведите тестовый платёж",
      text: "Используйте тестовый способ оплаты. Запросите платёж с ключами тестового магазина. Сверьте статус, признак тестового режима, сумму, валюту и связь с нужным заказом. Надёжно сохраните событие и подтвердите приём кодом HTTP 200."
    },
    troubleshoot: {
      name: "Учитывайте двухстадийную оплату",
      text: "При статусе `waiting_for_capture` уведомление об успехе ещё не ожидается. Проверьте настройку подтверждения и завершите тест в песочнице. Учитывайте пару из ID платежа и события, чтобы повтор не привёл к двойной обработке."
    },
  },
} satisfies ServiceContent

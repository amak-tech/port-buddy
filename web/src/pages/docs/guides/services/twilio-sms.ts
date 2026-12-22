import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/sms',
  source: 'https://www.twilio.com/docs/usage/webhooks/messaging-webhooks',
  example: String.raw`curl -i -d 'Body=Test&MessageSid=SM_DEMO' http://127.0.0.1:3000/sms`,
  setupExample: `<Response/>`,
  en: {
    intro: "Use a number you control to check inbound routing. An empty TwiML response lets you confirm receipt before enabling outbound replies. Carrier or Twilio charges may still apply to the test.",
    prerequisite: "An SMS-capable Twilio number configured for direct webhook delivery, the account’s Auth Token and a local form handler.",
    prepare: {
      name: "Parse a form submission",
      text: "Read POST parameters as form fields. Use Twilio’s request validator with the exact external HTTPS URL, the submitted parameters and `X-Twilio-Signature`. Configure the public URL after starting the tunnel. Reject the unsigned sample without sending any SMS."
    },
    configure: {
      name: "Route incoming messages",
      text: "Open the number’s Messaging settings. Under **A message comes in** choose Webhook, enter the public address, select HTTP POST and save. Have the receiver return HTTP 200 with an XML content type and this empty TwiML document after validation."
    },
    test: {
      name: "Match the message ID",
      text: "Send a short message to the Twilio number. Find `MessageSid` in the incoming form and compare it with the messaging log in the console. Keep phone numbers and `Body` out of application logs."
    },
    troubleshoot: {
      name: "Fix a proxy-related signature error",
      text: "If the SDK returns false, compare its URL with the configured one, including path, case, slash and query string. Signing the internal `http://localhost:3000/sms` address instead of the public HTTPS URL changes the result."
    },
  },
  ru: {
    intro: "Проверьте приём на своём номере. Пустой ответ TwiML позволит подтвердить доставку до включения исходящих сообщений. За тестовое SMS оператор или Twilio может взимать плату.",
    prerequisite: "Номер Twilio с поддержкой SMS и прямой доставкой вебхуков, Auth Token аккаунта и локальный обработчик данных формы.",
    prepare: {
      name: "Разберите данные формы",
      text: "Читайте параметры POST как поля формы. Валидатору Twilio передайте точный внешний URL с HTTPS, параметры формы и `X-Twilio-Signature`. Укажите внешний адрес после запуска туннеля. Отклоните неподписанный пример без отправки SMS."
    },
    configure: {
      name: "Настройте входящие сообщения",
      text: "В настройках номера откройте Messaging. Для **A message comes in** выберите Webhook, вставьте публичный адрес, укажите HTTP POST и сохраните. После проверки возвращайте HTTP 200 с типом XML и пустым документом TwiML из примера."
    },
    test: {
      name: "Сверьте идентификатор SMS",
      text: "Отправьте короткое SMS на номер Twilio. Сравните `MessageSid` из входящей формы с идентификатором в журнале сообщений консоли. Не записывайте в логи номера телефонов и содержимое `Body`."
    },
    troubleshoot: {
      name: "Устраните ошибку подписи за прокси",
      text: "Если SDK отклоняет запрос, сравните URL в валидаторе с настройками Twilio, включая регистр, путь, слеш и параметры. При проверке по внутреннему адресу `http://localhost:3000/sms` вместо внешнего HTTPS результат будет другим."
    },
  },
} satisfies ServiceContent

import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/bitrix24',
  source: 'https://apidocs.bitrix24.ru/local-integrations/local-webhooks.html',
  example: String.raw`curl -i \
  -d 'event=ONCRMDEALUPDATE&data[FIELDS][ID]=42' \
  http://127.0.0.1:3000/hooks/bitrix24`,
  en: {
    intro: "An outgoing webhook lets the portal notify your code when a deal changes. The incoming webhook URL serves a different purpose. It gives an application access to Bitrix24 methods and should stay private.",
    prerequisite: "Permission to create a local integration on a test portal and a deal with fictional data.",
    prepare: {
      name: "Parse nested form fields",
      text: "Configure the POST handler for form data. Read `event`, `data[FIELDS][ID]` and `auth[application_token]`. Return 403 until the expected token is configured. Use this request to check parsing without running CRM actions."
    },
    configure: {
      name: "Select the outgoing integration",
      text: "Open **Developer resources → Other → Outbound webhook** in Bitrix24. Enter the handler URL and subscribe to the deal update event `ONCRMDEALUPDATE`. Create the hook. Save its application token as a secret in your local environment and restart the receiver."
    },
    test: {
      name: "Change just the deal title",
      text: "Save a new title on the test deal. Check the application token and expected portal, then match the received ID to the open deal. The notification identifies the record. Fetch any extra fields through a separately authorized API client."
    },
    troubleshoot: {
      name: "Stop repeated updates",
      text: "If the handler writes back to the deal, each write can trigger another event. Keep the test read-only. Before enabling writes, compare the intended value with the current field and skip changes that would have no effect."
    },
  },
  ru: {
    intro: "Исходящий вебхук отправляет вашему приложению событие об изменении сделки. Входящий вебхук нужен для вызова методов Битрикс24. Его адрес даёт доступ к данным портала и должен оставаться в секрете.",
    prerequisite: "Права на создание локальной интеграции на тестовом портале и сделка с вымышленными данными.",
    prepare: {
      name: "Разберите вложенные поля формы",
      text: "Настройте обработчик POST для данных формы. Прочитайте `event`, `data[FIELDS][ID]` и `auth[application_token]`. Пока токен не настроен, возвращайте 403. Проверьте разбор полей запросом ниже без выполнения действий в CRM."
    },
    configure: {
      name: "Выберите исходящий вебхук",
      text: "В разделе **Разработчикам → Готовые сценарии → Другое → Исходящий вебхук** вставьте адрес обработчика. Выберите обновление сделки `ONCRMDEALUPDATE`. Создайте вебхук, сохраните показанный токен приложения в переменной окружения и перезапустите обработчик."
    },
    test: {
      name: "Измените только название сделки",
      text: "Переименуйте тестовую сделку и сохраните изменения. Проверьте токен и портал отправителя, затем сравните полученный ID с открытой сделкой. Если нужны дополнительные поля записи, запросите их отдельным авторизованным клиентом API."
    },
    troubleshoot: {
      name: "Исключите цикл обновлений",
      text: "Если обработчик меняет ту же сделку, каждое сохранение может вызвать очередное уведомление. Для проверки оставьте только чтение. Перед включением записи сравнивайте новое значение с текущим и пропускайте совпадения."
    },
  },
} satisfies ServiceContent

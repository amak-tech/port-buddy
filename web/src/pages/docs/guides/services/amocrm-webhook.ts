import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/amocrm',
  source: 'https://www.amocrm.ru/developers/content/crm_platform/webhooks-format',
  example: String.raw`curl -i \
  -d 'leads[status][0][id]=42&leads[status][0][old_status_id]=10&leads[status][0][status_id]=20' \
  http://127.0.0.1:3000/hooks/amocrm`,
  en: {
    intro: "Move a dummy deal once and inspect which stage it left and which it entered. This is a useful test before connecting a notification bot or synchronizing stages with a second system.",
    prerequisite: "An amoCRM test account with webhook access and two stages in one pipeline. Disable real notifications and writes for this exercise.",
    prepare: {
      name: "Send a simulated stage change",
      text: "The handler must accept `application/x-www-form-urlencoded`. Parse the bracketed keys into a collection of status changes. Use this local fixture to confirm that old and new IDs stay distinct. Treat the incoming values as untrusted hints."
    },
    configure: {
      name: "Subscribe to one event",
      text: "Add a webhook in the account’s integrations area. Enter the complete public address and select the deal status change event. Save it. Leave general deal edits unchecked so a name change does not obscure the test."
    },
    test: {
      name: "Compare the transition",
      text: "Move the test card to the next stage. Inside `leads[status]` check each item’s `id`, `old_status_id` and `status_id`. Before any business action, reread the record using an authenticated amoCRM client and verify the account, pipeline and current stage."
    },
    troubleshoot: {
      name: "Diagnose empty fields",
      text: "When a POST arrives with an empty parsed body, check the content type and form parser first. Some frameworks preserve the literal key `leads[status][0][id]` instead of building an array. Avoid logging the entire contact or deal to investigate."
    },
  },
  ru: {
    intro: "Перенесите пробную сделку на соседний этап и проверьте, откуда и куда она попала. Так можно проверить логику перед подключением бота или синхронизацией воронки с другой системой.",
    prerequisite: "Тестовый аккаунт amoCRM с доступом к вебхукам и два этапа одной воронки. Отключите реальные уведомления и запись данных на время проверки.",
    prepare: {
      name: "Сымитируйте смену этапа",
      text: "Обработчик должен принимать `application/x-www-form-urlencoded`. Разберите ключи с квадратными скобками как коллекцию изменений статуса. На локальном примере проверьте, что прежний и новый ID не перепутаны. Данные уведомления требуют отдельной проверки."
    },
    configure: {
      name: "Подпишитесь на одно событие",
      text: "Добавьте вебхук в разделе интеграций аккаунта. Укажите полный публичный адрес и выберите событие **Смена статуса сделки**. Сохраните настройки. Не выбирайте все изменения сделки, чтобы переименование не мешало проверке."
    },
    test: {
      name: "Сверьте переход",
      text: "Перетащите карточку на следующий этап. Для каждого элемента `leads[status]` сверьте `id`, `old_status_id` и `status_id`. Перед любым действием заново прочитайте запись через авторизованный клиент amoCRM и проверьте аккаунт, воронку и актуальный этап."
    },
    troubleshoot: {
      name: "Если поля пустые",
      text: "Если POST приходит с пустым телом после разбора, проверьте тип содержимого и парсер форм. Некоторые фреймворки оставляют буквальный ключ `leads[status][0][id]` вместо массива. Для диагностики достаточно имён полей без данных клиентов."
    },
  },
} satisfies ServiceContent

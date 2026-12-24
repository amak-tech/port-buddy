import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/github',
  source: 'https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks',
  example: String.raw`curl -i -H 'X-GitHub-Event: ping' -H 'Content-Type: application/json' \
  -d '{"zen":"test"}' \
  http://127.0.0.1:3000/hooks/github`,
  en: {
    intro: "A successful ping proves GitHub can reach your route. A push tests a different part of the handler. Use a disposable branch to see which ref your code actually receives.",
    prerequisite: "Admin access to a test repository and a receiver that can read the original request bytes.",
    prepare: {
      name: "Accept a signed ping",
      text: "Register a JSON POST route. Validate `X-Hub-Signature-256` with the webhook secret and raw body before parsing JSON. Branch on `X-GitHub-Event` and return a 2xx response for `ping` even though it has no commits. The unsigned probe below should be rejected by your app."
    },
    configure: {
      name: "Subscribe to pushes",
      text: "In repository **Settings → Webhooks → Add webhook**, set Payload URL to the full address above. Choose `application/json`, enter the same secret, leave SSL verification enabled and select just the push event. Save the active hook."
    },
    test: {
      name: "Match a delivery to a commit",
      text: "Open **Recent Deliveries** and check the ping response. Push one commit to your test branch. Find the push by its delivery ID and compare `ref` and `after` with the branch and commit you pushed."
    },
    troubleshoot: {
      name: "Replay a failure safely",
      text: "A 415 often means the hook sent form data to a JSON-only handler. Fix the content type, then use **Redeliver** on a test delivery. Keep a record of `X-GitHub-Delivery` so the same delivery cannot start a second build."
    },
  },
  ru: {
    intro: "Успешный ping показывает, что GitHub видит обработчик. Событие push проверяет другую часть кода. Отправьте коммит в тестовую ветку и посмотрите, какое имя ветки приходит в запросе.",
    prerequisite: "Права администратора в тестовом репозитории и обработчик с доступом к исходному телу запроса.",
    prepare: {
      name: "Подготовьте обработчик для ping",
      text: "Создайте маршрут POST для JSON. До разбора JSON проверьте `X-Hub-Signature-256` по секрету вебхука и исходным байтам запроса. Прочитайте `X-GitHub-Event`. Для `ping` верните ответ 2xx, даже если в теле нет коммитов. Запрос ниже без подписи обработчик должен отклонить."
    },
    configure: {
      name: "Подпишитесь на push",
      text: "В репозитории откройте **Settings → Webhooks → Add webhook**. Вставьте полный адрес в Payload URL. Выберите `application/json`, укажите тот же секрет, оставьте проверку SSL включённой и подпишитесь только на push. Сохраните активный вебхук."
    },
    test: {
      name: "Сопоставьте доставку с коммитом",
      text: "Откройте **Recent Deliveries** и проверьте ответ на ping. Отправьте один коммит в тестовую ветку. Найдите push по идентификатору доставки и сравните `ref` и `after` с именем ветки и хешем коммита."
    },
    troubleshoot: {
      name: "Повторите неудачную доставку",
      text: "Код 415 часто означает, что вместо JSON пришли данные формы. Исправьте тип содержимого, затем нажмите **Redeliver** у тестовой доставки. Сохраняйте значение `X-GitHub-Delivery`, чтобы повторный запрос не запускал вторую сборку."
    },
  },
} satisfies ServiceContent

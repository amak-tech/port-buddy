import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/bitbucket',
  source: 'https://support.atlassian.com/bitbucket-cloud/docs/manage-webhooks/',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"push":{"changes":[]}}' \
  http://127.0.0.1:3000/hooks/bitbucket`,
  en: {
    intro: "A single push can update several references. Use two small pushes to check that a local build listener selects the correct branch without starting any real deployments.",
    prerequisite: "A Bitbucket Cloud repository you administer and a local receiver with deployment actions disabled.",
    prepare: {
      name: "Read the event key",
      text: "Accept POST requests, validate the `X-Hub-Signature` header against the raw body using the webhook secret and check `X-Event-Key`. For `repo:push`, iterate over `push.changes`. Reject a request without a valid signature, including this local probe."
    },
    configure: {
      name: "Configure a repository notification",
      text: "Open **Repository settings → Webhooks → Add webhook**. Give the hook a recognizable title, paste the address, configure the shared secret and keep the hook active. Select repository pushes and save. Enable request history before testing if you need delivery details."
    },
    test: {
      name: "Compare two updates",
      text: "Push a new test branch, then push one more commit to it. In the first delivery `old` may be null. In the second, compare the old and new target hashes and the value of `new.name`. Return a 2xx response after accepting the event."
    },
    troubleshoot: {
      name: "Handle branch removal",
      text: "If deleting the temporary branch produces a 500, inspect the change before reading `new.target`. For a deleted ref, `new` can be null. Read the previous name from `old` and skip the build."
    },
  },
  ru: {
    intro: "Один push может изменить сразу несколько ссылок Git. Две отправки в тестовый репозиторий помогут проверить выбор ветки в локальном обработчике без запуска настоящего деплоя.",
    prerequisite: "Репозиторий Bitbucket Cloud с правами администратора и локальный обработчик с отключённым деплоем.",
    prepare: {
      name: "Прочитайте тип события",
      text: "Принимайте POST, проверяйте `X-Hub-Signature` по исходному телу и секрету вебхука. Тип события находится в `X-Event-Key`. Для `repo:push` переберите массив `push.changes`. Отклоняйте запросы без верной подписи, включая пример ниже."
    },
    configure: {
      name: "Настройте уведомление репозитория",
      text: "Откройте **Repository settings → Webhooks → Add webhook**. Задайте понятное название, вставьте адрес, укажите общий секрет и включите вебхук. Выберите отправку изменений в репозиторий и сохраните настройки. Чтобы посмотреть детали доставки, заранее включите историю запросов."
    },
    test: {
      name: "Сравните два события",
      text: "Отправьте новую тестовую ветку, затем добавьте в неё ещё один коммит. В первом уведомлении `old` может быть пустым. Во втором сравните хеши старого и нового коммитов и значение `new.name`. После приёма события верните код 2xx."
    },
    troubleshoot: {
      name: "Учтите удаление ветки",
      text: "Если после удаления временной ветки сервер вернул 500, проверьте элемент массива до обращения к `new.target`. При удалении `new` может быть пустым. Прочитайте прежнее имя из `old` и пропустите сборку."
    },
  },
} satisfies ServiceContent

import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/gitlab',
  source: 'https://docs.gitlab.com/user/project/integrations/webhooks/',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"object_kind":"merge_request"}' \
  http://127.0.0.1:3000/hooks/gitlab`,
  en: {
    intro: "GitLab can reject a loopback URL before it ever reaches your app. Use a public HTTPS URL for the project hook while the merge request handler runs on your machine.",
    prerequisite: "A project where you can manage webhooks, a test merge request and a local POST handler.",
    prepare: {
      name: "Choose the matching verifier",
      text: "For a signing token use a Standard Webhooks verifier with the original payload and the `webhook-id`, `webhook-timestamp` and `webhook-signature` headers. Older hooks may use a secret token in `X-Gitlab-Token`. Configure one expected method explicitly and reject the unsigned probe."
    },
    configure: {
      name: "Add the project hook",
      text: "In **Settings → Webhooks**, add the HTTPS address and select merge request events. Generate a signing token if available, store it in the local receiver and keep SSL verification on. Save the hook after restarting your handler with the new settings."
    },
    test: {
      name: "Exercise the event filter",
      text: "Choose the merge request event from **Test**. In **Recent events**, compare the HTTP response with your log of `object_kind` and `object_attributes.action`. Then edit the title of the test merge request to check an actual update."
    },
    troubleshoot: {
      name: "Find an empty test result",
      text: "GitLab may need an existing merge request to generate test data. Create one in the same project. If no history appears, check delivery logging. For a 401, confirm which token you copied before changing application code."
    },
  },
  ru: {
    intro: "GitLab может отклонить адрес localhost ещё до отправки запроса. Укажите в настройках проекта публичный адрес HTTPS, а код для обработки merge request оставьте на своём компьютере.",
    prerequisite: "Проект с правом на настройку вебхуков, тестовый merge request и локальный обработчик POST.",
    prepare: {
      name: "Проверьте тип токена",
      text: "Для signing token используйте библиотеку Standard Webhooks. Передайте ей исходное тело и заголовки `webhook-id`, `webhook-timestamp` и `webhook-signature`. В старых проектах встречается secret token в `X-Gitlab-Token`. Явно выберите ожидаемый способ проверки и отклоняйте запросы без подтверждения."
    },
    configure: {
      name: "Добавьте вебхук проекта",
      text: "В разделе **Settings → Webhooks** добавьте адрес HTTPS и выберите события merge request. Если доступен signing token, создайте его и сохраните в настройках локального приложения. Оставьте проверку SSL включённой. Перезапустите обработчик и сохраните вебхук."
    },
    test: {
      name: "Проверьте фильтр событий",
      text: "В меню **Test** выберите событие merge request. В **Recent events** сопоставьте ответ сервера с полями `object_kind` и `object_attributes.action` в журнале приложения. Измените заголовок тестового merge request и проверьте настоящее обновление."
    },
    troubleshoot: {
      name: "Если тест не дал результата",
      text: "Для генерации тестовых данных GitLab может понадобиться существующий merge request в этом проекте. Создайте его. Если история пуста, проверьте запись доставок. При коде 401 сначала уточните, какой тип токена вы скопировали."
    },
  },
} satisfies ServiceContent

import type { ServiceContent } from '../serviceContent'

export default {
  port: 8787,
  endpoint: '/webhook-test/orders',
  source: 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/',
  example: `http://:8787 {
    bind 127.0.0.1
    handle /webhook-test/orders {
        reverse_proxy 127.0.0.1:5678
    }
    handle {
        respond 404
    }
}`,
  setupExample: String.raw`curl -i -H "X-Test-Key: $N8N_TEST_KEY" -H 'Content-Type: application/json' \
  -d '{"order":"demo-42"}' "$HOOK_URL"`,
  en: {
    intro: "The Webhook node has two URLs. Start with the temporary listener so you can inspect a sample order in the editor. A small proxy keeps the editor itself off the tunnel.",
    prerequisite: "n8n on port `5678`, Caddy on the same host and a test workflow with no external actions. Set `N8N_TEST_KEY` in your shell to a fresh random value.",
    prepare: {
      name: "Isolate the test path",
      text: "Add a Webhook node with method POST, path `orders` and immediate response. Select Header Auth and set `X-Test-Key` to the same secret. Save this as `Caddyfile` and run `caddy run --config Caddyfile` in its directory. Check that a request to the root of port 8787 returns 404."
    },
    configure: {
      name: "Arm the listener",
      text: "Select **Test URL → Listen for test event**. Check that the path matches your proxy rule. In another terminal set `HOOK_URL` to the complete public address above, then send the sample while n8n is listening."
    },
    test: {
      name: "Check the node output",
      text: "Open the Webhook node output. Find `body.order` and confirm its value is `demo-42`. To repeat the test, start listening again. If n8n runs in Docker, check that Caddy can reach the published loopback port from the host."
    },
    troubleshoot: {
      name: "Resolve a 404 after publishing",
      text: "Publishing activates the production path `/webhook/orders`. Change the Caddy matcher and sender URL together, reload Caddy and look under **Executions**. Stop both the tunnel and Caddy when done. Keep the editor off the public route."
    },
  },
  ru: {
    intro: "У узла Webhook два адреса. Сначала отправим пробный заказ временному обработчику, чтобы увидеть данные в редакторе. Прокси пропустит только нужный запрос и оставит редактор доступным локально.",
    prerequisite: "n8n на порту `5678`, Caddy на той же машине и тестовый сценарий без внешних действий. Задайте в терминале переменную `N8N_TEST_KEY` со случайным значением.",
    prepare: {
      name: "Оставьте только тестовый маршрут",
      text: "В узле Webhook выберите POST, путь `orders` и немедленный ответ. Для Header Auth задайте заголовок `X-Test-Key` с тем же секретом. Сохраните пример в `Caddyfile` и запустите `caddy run --config Caddyfile` в этой папке. Убедитесь, что корень сайта на порту 8787 возвращает 404."
    },
    configure: {
      name: "Включите ожидание запроса",
      text: "Выберите **Test URL → Listen for test event**. Сверьте путь с правилом прокси. В другом терминале задайте переменной `HOOK_URL` полный публичный адрес из предыдущего шага и отправьте пример, пока n8n ждёт запрос."
    },
    test: {
      name: "Проверьте результат узла",
      text: "Откройте результат узла Webhook. В поле `body.order` должно быть значение `demo-42`. Перед повторной проверкой снова включите ожидание. Если n8n запущен в Docker, проверьте, что Caddy видит порт контейнера на локальном интерфейсе хоста."
    },
    troubleshoot: {
      name: "Устраните 404 после публикации",
      text: "После публикации активен рабочий путь `/webhook/orders`. Измените путь в Caddy и URL отправителя, перезагрузите Caddy и проверьте раздел **Executions**. После проверки остановите туннель и Caddy. Оставьте редактор вне публичного маршрута."
    },
  },
} satisfies ServiceContent

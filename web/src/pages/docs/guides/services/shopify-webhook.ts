import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/hooks/shopify',
  source: 'https://help.shopify.com/en/manual/fulfillment/setup/notifications/webhooks',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"id":42,"title":"Sample product"}' \
  http://127.0.0.1:3000/hooks/shopify`,
  en: {
    intro: "Use a development store and a product topic to exercise delivery without creating an order. This guide uses a webhook created in the Shopify admin, so the key must belong to that configuration.",
    prerequisite: "A development store where you can manage notifications, a dummy product and a local POST route that preserves the raw request body.",
    prepare: {
      name: "Read the raw payload",
      text: "Validate `X-Shopify-Hmac-Sha256` using Shopify’s documented verification method and the signing secret for your admin webhook. Capture the body before JSON parsing. Use the unsigned product fixture below to confirm your handler blocks unverified requests."
    },
    configure: {
      name: "Create a product notification",
      text: "In **Settings → Notifications → Webhooks** create a webhook for a product update. Choose JSON, enter the full public URL and select a supported API version. Save it and configure the matching signing key in your receiver."
    },
    test: {
      name: "Compare sample and real data",
      text: "Use **Send test** from the webhook menu. Check for the `products/update` topic and a successful response. Then edit your dummy product. Compare the second delivery’s product ID with the actual record in the store."
    },
    troubleshoot: {
      name: "Diagnose a signature mismatch",
      text: "If all requests fail validation, check that the framework did not serialize JSON a second time and that the secret belongs to this webhook. If you receive multiple deliveries, deduplicate by event identifier before updating inventory."
    },
  },
  ru: {
    intro: "Для проверки доставки без создания заказа используйте тестовый магазин и событие изменения товара. В этом примере вебхук создаётся в панели Shopify, поэтому и ключ нужен от этой настройки.",
    prerequisite: "Тестовый магазин с правом на настройку уведомлений, пробный товар и локальный маршрут POST с доступом к исходному телу.",
    prepare: {
      name: "Сохраните исходное тело",
      text: "Проверьте `X-Shopify-Hmac-Sha256` по инструкции Shopify с секретом для вебхука из панели магазина. Получите байты до разбора JSON. Убедитесь на неподписанном примере товара, что запрос без проверки не проходит."
    },
    configure: {
      name: "Создайте уведомление о товаре",
      text: "Откройте **Settings → Notifications → Webhooks** и создайте вебхук для обновления товара. Выберите JSON, укажите полный публичный адрес и поддерживаемую версию API. Сохраните настройки и задайте соответствующий ключ в приложении."
    },
    test: {
      name: "Сравните пример и настоящее изменение",
      text: "Выберите **Send test** в меню вебхука. Проверьте тему `products/update` и успешный ответ. Затем измените тестовый товар. Сравните ID товара во втором уведомлении с записью в магазине."
    },
    troubleshoot: {
      name: "Найдите причину ошибки подписи",
      text: "Если проверку не проходит ни один запрос, убедитесь, что фреймворк не сериализует JSON повторно и секрет относится к этому вебхуку. При повторах сверяйте ID события до изменения остатков."
    },
  },
} satisfies ServiceContent

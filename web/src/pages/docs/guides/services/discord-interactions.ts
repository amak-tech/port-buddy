import type { ServiceContent } from '../serviceContent'

export default {
  port: 3000,
  endpoint: '/interactions',
  source: 'https://docs.discord.com/developers/interactions/overview',
  example: String.raw`curl -i -H 'Content-Type: application/json' \
  -d '{"type":1}' \
  http://127.0.0.1:3000/interactions`,
  setupExample: `{"type":1}`,
  en: {
    intro: "Choose this setup for a Discord app that receives commands over HTTP. Discord switches interaction delivery away from the Gateway when you set the endpoint. A channel webhook for posting messages serves a different purpose.",
    prerequisite: "A test Discord application, its public key, a registered slash command and a server where the app is installed.",
    prepare: {
      name: "Handle the signed PING",
      text: "Use Discord’s interaction middleware or a maintained Ed25519 library. Check `X-Signature-Ed25519` against the timestamp from `X-Signature-Timestamp` followed by the unmodified body. Reject invalid signatures with 401. The unsigned PING below should fail even though its JSON is valid."
    },
    configure: {
      name: "Return a PONG",
      text: "For a valid signed request with `type` equal to 1, respond with HTTP 200, content type `application/json` and the body shown below. In the Developer Portal open **General Information**, enter the full Interactions Endpoint URL and save. Discord runs the handshake immediately."
    },
    test: {
      name: "Invoke your slash command",
      text: "Run the registered command in the test server. Look for interaction type 2 and the command in `data.name`. Reply within three seconds, or send a deferred response before starting slow work."
    },
    troubleshoot: {
      name: "Check the key and bytes",
      text: "If saving fails with 401, check that the public key belongs to the same application. Re-encoding parsed JSON changes the signed bytes. If PING succeeds but the command is absent, check the command registration and installation context."
    },
  },
  ru: {
    intro: "Этот вариант подходит боту, который принимает команды по HTTP. После настройки адреса Discord перестанет доставлять взаимодействия через Gateway. Вебхук канала для отправки сообщений решает другую задачу.",
    prerequisite: "Тестовое приложение Discord, его публичный ключ, зарегистрированная слеш-команда и сервер с установленным приложением.",
    prepare: {
      name: "Обработайте подписанный PING",
      text: "Используйте обработчик взаимодействий Discord или библиотеку Ed25519. Проверьте `X-Signature-Ed25519` для последовательности из значения `X-Signature-Timestamp` и исходного тела. При неверной подписи верните 401. Запрос ниже должен быть отклонён, хотя JSON корректен."
    },
    configure: {
      name: "Верните PONG",
      text: "При корректной подписи и `type` равном 1 верните HTTP 200 с типом `application/json` и телом из примера. В Developer Portal откройте **General Information**, заполните Interactions Endpoint URL и сохраните. Discord сразу выполнит проверку."
    },
    test: {
      name: "Вызовите слеш-команду",
      text: "Вызовите зарегистрированную команду на тестовом сервере. Найдите взаимодействие типа 2 и имя команды в `data.name`. Ответьте за три секунды или отправьте отложенное подтверждение до начала долгой операции."
    },
    troubleshoot: {
      name: "Проверьте ключ и байты",
      text: "При ошибке 401 проверьте, что публичный ключ принадлежит этому приложению. Повторная сериализация JSON меняет подписанные байты. Если PING успешен, но команды нет, проверьте её регистрацию и место установки приложения."
    },
  },
} satisfies ServiceContent

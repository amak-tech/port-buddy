import type { ServiceContent } from '../serviceContent'

export default {
  port: 8123,
  endpoint: '/',
  source: 'https://www.home-assistant.io/integrations/http/',
  example: `curl -sS -o /dev/null -w "%{http_code}" http://127.0.0.1:8123/`,
  en: {
    intro: "A dashboard may load while live sensor values stay frozen. Test the initial HTTPS request and the WebSocket connection separately using a disposable instance with a virtual helper.",
    prerequisite: "An updated, isolated installation with no real devices or credentials, completed onboarding and a non-admin test user with MFA. Keep local administrator access available.",
    prepare: {
      name: "Confirm the local address",
      text: "Open the local dashboard from the machine running the CLI. This example uses a container mapped to `127.0.0.1:8123`. Check the actual HTTP port in your installation and adjust the commands. Verify that a private browser window requires sign-in. Do not expose an unfinished setup screen."
    },
    configure: {
      name: "Limit proxy trust",
      text: "If Home Assistant rejects a forwarded request, stop the tunnel and inspect the HTTP integration log. For a trusted reverse proxy, configure the forwarded header option and trust only the immediate proxy address you verified. A container may see a bridge address. Never trust every network or allow IP-based login here."
    },
    test: {
      name: "Watch a virtual switch",
      text: "Reopen the tunnel if needed. Turn off Wi-Fi on the phone, open the assigned HTTPS address and sign in as the test user. Toggle an `input_boolean` helper locally. The phone should update without a page refresh."
    },
    troubleshoot: {
      name: "Investigate stale values",
      text: "In the browser network panel look for a successful upgrade on `/api/websocket`. Check intermediate proxies if ordinary pages load but the upgrade fails. Sign out, close the tunnel and remove any temporary proxy trust after the test."
    },
  },
  ru: {
    intro: "Панель может открываться, даже когда показания датчиков не обновляются. На отдельном экземпляре с виртуальным переключателем проверьте загрузку страницы по HTTPS и соединение WebSocket.",
    prerequisite: "Обновлённая изолированная установка без реальных устройств и секретов, завершённая настройка и тестовый пользователь без прав администратора с двухфакторной защитой. Сохраните локальный доступ администратора.",
    prepare: {
      name: "Проверьте локальный адрес",
      text: "Откройте панель с машины, где запущен CLI. В примере порт контейнера опубликован на `127.0.0.1:8123`. Проверьте HTTP-порт своей установки и поправьте команды. В приватном окне должен появиться запрос входа. Не открывайте наружу экран первоначальной настройки."
    },
    configure: {
      name: "Ограничьте доверие к прокси",
      text: "Если Home Assistant отклоняет запрос через прокси, остановите туннель и проверьте журнал интеграции HTTP. Для доверенного прокси включите обработку X-Forwarded-For и укажите только проверенный адрес ближайшего прокси. В контейнере это может быть адрес моста. Не доверяйте всем сетям и не включайте вход по IP."
    },
    test: {
      name: "Проверьте виртуальный переключатель",
      text: "При необходимости запустите туннель снова. Отключите Wi-Fi на телефоне, откройте выданный адрес HTTPS и войдите тестовым пользователем. Локально измените состояние помощника `input_boolean`. На телефоне значение должно измениться без перезагрузки."
    },
    troubleshoot: {
      name: "Если показания не обновляются",
      text: "В сетевой панели браузера проверьте переключение протокола на `/api/websocket`. Если обычные страницы открываются, но соединение не устанавливается, проверьте промежуточные прокси. Выйдите из аккаунта, закройте туннель и удалите временные настройки доверия."
    },
  },
} satisfies ServiceContent

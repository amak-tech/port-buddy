import type { ServiceContent } from '../serviceContent'

export default {
  port: 8096,
  endpoint: '/',
  source: 'https://jellyfin.org/docs/general/post-install/networking/',
  example: `curl -sS -o /dev/null -w "%{http_code}" http://127.0.0.1:8096/web/index.html`,
  en: {
    intro: "This short test checks login and library browsing behind a shared IP. Port Buddy buffers HTTP responses, so a working catalogue does not guarantee large video playback. Use small test files and avoid long streaming sessions.",
    prerequisite: "An updated test server, a password-protected non-admin user limited to one test library and no personal media. Finish server setup before opening a tunnel.",
    prepare: {
      name: "Check the local web client",
      text: "Sign in locally in a private window using the test account. The default HTTP port is `8096`. If you configured a Base URL such as `/jellyfin`, include it in this check and every client address. Confirm anonymous visitors cannot open your library."
    },
    configure: {
      name: "Set the client address",
      text: "Check **Networking → Remote Access Settings** and the test user’s remote access permissions. Review proxy handling so remote visitors are not treated as trusted local users. On the phone choose manual server entry and use the public HTTPS URL, including any Base URL. Omit the local port."
    },
    test: {
      name: "Browse over mobile data",
      text: "Disable Wi-Fi, sign in and open one test item’s details. Check that the user can see the expected library only. LAN discovery does not cross this HTTP tunnel, so an empty automatic server list is normal."
    },
    troubleshoot: {
      name: "Distinguish login and playback issues",
      text: "A 404 from a native client often points to an omitted Base URL. If thumbnails load but a large video stalls, stop the transfer and check media size and proxy limits. Sign out and close the tunnel when the test is over."
    },
  },
  ru: {
    intro: "Эта проверка поможет открыть каталог за общим IP и проверить вход. Port Buddy буферизует ответы HTTP, поэтому доступ к каталогу не гарантирует воспроизведение больших видео. Используйте небольшие тестовые файлы и избегайте длительных трансляций.",
    prerequisite: "Обновлённый тестовый сервер без личных медиафайлов и защищённый паролем пользователь без прав администратора с доступом к одной пробной библиотеке. Завершите настройку до открытия туннеля.",
    prepare: {
      name: "Проверьте локальный веб-клиент",
      text: "Войдите локально в приватном окне с тестовой учётной записью. Стандартный порт HTTP — `8096`. Если задан Base URL, например `/jellyfin`, добавьте его к проверочному запросу и адресам клиентов. Убедитесь, что без входа библиотека недоступна."
    },
    configure: {
      name: "Укажите адрес сервера в клиенте",
      text: "Проверьте **Networking → Remote Access Settings** и право удалённого входа тестового пользователя. Убедитесь, что прокси не даёт внешним посетителям привилегии локальной сети. На телефоне добавьте сервер вручную по адресу HTTPS с учётом Base URL. Локальный порт указывать не нужно."
    },
    test: {
      name: "Откройте каталог через мобильную сеть",
      text: "Отключите Wi-Fi, войдите и откройте карточку тестового файла. Пользователь должен видеть только выбранную библиотеку. Автоматическое обнаружение серверов локальной сети не проходит через HTTP-туннель, поэтому пустой список при поиске ожидаем."
    },
    troubleshoot: {
      name: "Разделите проблемы входа и воспроизведения",
      text: "Код 404 в приложении часто связан с пропущенным Base URL. Если обложки загружаются, а крупное видео зависает, остановите передачу и проверьте размер файла и ограничения прокси. После теста завершите сеанс и отключите туннель."
    },
  },
} satisfies ServiceContent

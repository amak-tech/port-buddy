import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://redis.io/docs/latest/manual/cli/',
  local: "redis-cli -h 127.0.0.1 -p 6379 --user healthcheck --askpass PING",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:16379:127.0.0.1:6379 -p 43452 demo@tcp.example.net",
  check: "redis-cli -h 127.0.0.1 -p 16379 --user healthcheck --askpass GET demo:status",
  en: {
    intro: "A Redis instance bound to loopback is reachable from an SSH service on the same machine. Preserve protected mode and authentication. TCP forwarding makes the request look local to Redis.",
    prerequisite: "A standalone Redis server, a recent redis-cli and an ACL user `healthcheck` permitted to run PING and read only a designated test key.",
    prepare: {
      name: "Confirm the ACL locally",
      text: "Run PING on the server using the restricted account. The password prompt prevents the password from appearing in shell history. Confirm you receive `PONG` before adding a tunnel."
    },
    configure: {
      name: "Keep the cache listener private",
      text: "Forward a free client port to `127.0.0.1:6379` on the SSH server. Use a different port from your local development cache to avoid querying the wrong instance. This example uses a loopback-only, non-TLS Redis listener inside SSH."
    },
    test: "From another terminal read the agreed test key. Compare the value with the server-side test data. A nil reply can mean that the key expired or that your client selected the wrong logical database.",
    troubleshoot: "`NOAUTH` means authentication is missing. `NOPERM` indicates that the ACL blocks the command or key. Keep the restriction in place and ask the administrator for the intended test key. Cluster redirects require a different network design."
  },
  ru: {
    intro: "К Redis на локальном интерфейсе можно подключиться через SSH на той же машине. Сохраните защищённый режим и аутентификацию. Redis видит такое TCP-соединение как локальное.",
    prerequisite: "Отдельный Redis, актуальный redis-cli и пользователь ACL `healthcheck` с правом выполнить PING и прочитать только выделенный тестовый ключ.",
    prepare: {
      name: "Проверьте ACL локально",
      text: "Запустите PING на сервере с ограниченной учётной записью. Ввод пароля по запросу не оставит его в истории команд. До запуска туннеля убедитесь, что получаете `PONG`."
    },
    configure: {
      name: "Оставьте порт Redis локальным",
      text: "Перенаправьте свободный порт клиента на `127.0.0.1:6379` сервера SSH. Выберите порт, отличный от локального кеша разработки, чтобы не перепутать экземпляры. В примере Redis без TLS принимает соединения только на локальном интерфейсе внутри SSH."
    },
    test: "В другом терминале прочитайте тестовый ключ и сравните результат с данными на сервере. Пустой ответ возможен, если истёк срок жизни ключа или клиент выбрал другую логическую базу.",
    troubleshoot: "Ошибка `NOAUTH` означает отсутствие аутентификации. `NOPERM` указывает на ограничение команды или ключа в ACL. Сохраните ограничения и уточните у администратора разрешённый тестовый ключ. Для перенаправлений Redis Cluster нужна другая схема сети."
  }
} satisfies TcpContent

import type { TcpContent } from '../serviceContent'

const verifyTls = 'psql "host=db.lab.example hostaddr=192.0.2.10 port=43452 dbname=demo user=report_reader sslmode=verify-full sslrootcert=/path/to/ca.crt" -c "SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()"'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://www.postgresql.org/docs/current/ssh-tunnels.html',
  local: "psql -h 127.0.0.1 -p 5432 -U report_reader -d demo -c \"SELECT current_user\"",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:15432:127.0.0.1:5432 -p 43452 demo@tcp.example.net",
  check: "psql -h 127.0.0.1 -p 15432 -U report_reader -d demo -c \"SELECT current_database(), current_user, inet_server_port()\"",
  en: {
    intro: "A developer can query a test PostgreSQL database behind CGNAT without making port 5432 public. Run the SSH service beside PostgreSQL and give the developer a separate database role with read access only.",
    prerequisite: "The `demo` database, read-only role `report_reader`, psql and an SSH account restricted to forwarding to `127.0.0.1:5432`.",
    prepare: {
      name: "Check TCP authentication on the database host",
      text: "Specify the loopback IP explicitly. A successful local socket login can use a different rule in `pg_hba.conf`. Require authentication even from loopback. The database sees a connection from the SSH server."
    },
    configure: {
      name: "Forward a separate port for psql",
      text: "On the laptop use port `15432` so a local PostgreSQL instance can keep 5432. Keep the SSH session open. Only the last port in the rule identifies the PostgreSQL server."
    },
    test: "In a second terminal ask PostgreSQL for the database name, role and server port. The client connects on 15432 while `inet_server_port()` should report 5432. Keep any required database TLS settings in your client profile.",
    troubleshoot: "A `no pg_hba.conf entry` message means a PostgreSQL server answered. Check the specific database, role, source address and TLS requirement in the matching rule. Avoid broad network rules and never switch authentication to `trust` to make a test pass.",
    alternative: {
      name: "Alternative for an isolated PostgreSQL test server with TLS",
      intro: "This replaces the SSH tunnel. It makes PostgreSQL itself publicly reachable. Use SSH if you cannot enforce all the controls below.",
      steps: [
        {
          name: "Require TLS and authentication on the database first",
          text: "Stop the SSH tunnel. Only proceed with a dedicated test database configured to reject plaintext and require strong authentication even on loopback. The CLI can make internet clients appear local. Check the order of `pg_hba.conf` rules, allow only the required role and database with `hostssl`, and rule out `trust` and broad fallback rules. Verify that plaintext and unauthenticated connections fail before starting the CLI on the database host.",
          command: "portbuddy tcp 5432"
        },
        {
          name: "Validate the certificate and check the current session",
          text: "On the laptop replace `host` with the name on the database certificate, `hostaddr` with the IP resolved from the new public TCP hostname, and the port with the one just assigned. Specify your CA file. Expect `t`. If verification fails, stop the tunnel and check the name and CA.",
          command: verifyTls
        }
      ]
    }
  },
  ru: {
    intro: "К тестовой базе PostgreSQL за CGNAT можно подключиться без публикации порта 5432. SSH и PostgreSQL работают на одной машине. Для чтения данных создайте отдельную роль с минимальными правами.",
    prerequisite: "База `demo`, роль `report_reader` с правом чтения, psql и учётная запись SSH с перенаправлением только на `127.0.0.1:5432`.",
    prepare: {
      name: "Проверьте вход по TCP на сервере базы",
      text: "Явно укажите локальный IP. При подключении через Unix-сокет может применяться другое правило `pg_hba.conf`. Требуйте аутентификацию и для локальных TCP-соединений, поскольку база видит адрес SSH-сервера."
    },
    configure: {
      name: "Выделите отдельный порт для psql",
      text: "На ноутбуке используйте порт `15432`, чтобы не мешать локальной установке PostgreSQL на 5432. Оставьте SSH-сеанс открытым. Серверу PostgreSQL соответствует последнее число в правиле."
    },
    test: "Во втором терминале запросите название базы, роль и серверный порт. Клиент подключается к 15432, а `inet_server_port()` должен вернуть 5432. Сохраните обязательные настройки TLS в профиле клиента.",
    troubleshoot: "Сообщение `no pg_hba.conf entry` означает, что сервер PostgreSQL ответил. Проверьте базу, роль, адрес источника и требования TLS в нужном правиле. Не расширяйте доступ на всю сеть и не переходите на `trust` ради проверки.",
    alternative: {
      name: "Вариант для изолированного тестового PostgreSQL с TLS",
      intro: "Этот вариант заменяет SSH-туннель и открывает сам PostgreSQL для интернета. Если нельзя обеспечить все условия ниже, используйте SSH.",
      steps: [
        {
          name: "Сначала настройте обязательные TLS и аутентификацию в базе",
          text: "Остановите SSH-туннель. Используйте только отдельную тестовую базу, которая отклоняет незашифрованные подключения и требует строгой аутентификации даже с локального адреса. Из-за CLI внешний клиент может выглядеть локальным. Проверьте порядок правил `pg_hba.conf`, разрешите через `hostssl` только нужную роль и базу, исключите `trust` и общие разрешающие правила. До запуска CLI на сервере базы убедитесь, что подключиться без TLS или без аутентификации невозможно.",
          command: "portbuddy tcp 5432"
        },
        {
          name: "Проверьте сертификат и текущий сеанс",
          text: "На ноутбуке замените `host` на имя из сертификата базы, `hostaddr` на IP, полученный через DNS для нового внешнего хоста TCP, и порт на только что выданный. Укажите путь к файлу корневого сертификата. Ожидаемый результат — `t`. При ошибке проверки остановите туннель и проверьте имя и цепочку доверия.",
          command: verifyTls
        }
      ]
    }
  }
} satisfies TcpContent

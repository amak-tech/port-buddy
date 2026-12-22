import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://dbeaver.com/docs/dbeaver/SSH-Configuration/',
  local: "pg_isready -h 127.0.0.1 -p 5432 -d demo",
  client: "Main → Host: 127.0.0.1\nMain → Port: 5432\nMain → Database: demo\nMain → Username: report_reader\nSSH → Host/IP: tcp.example.net\nSSH → Port: 43452\nSSH → User name: demo",
  check: "SELECT current_database(), current_schema(), current_user;",
  en: {
    intro: "DBeaver can pick a free local port and start SSH when you open the database connection. Use host and port fields so DBeaver can substitute that port automatically.",
    prerequisite: "DBeaver Desktop with the PostgreSQL driver, a database reader and an SSH key allowed to forward to PostgreSQL on the same host.",
    prepare: {
      name: "Check the private database address",
      text: "From the SSH host, check the local PostgreSQL listener. Require database credentials for loopback connections. A readiness response only confirms the server is accepting requests."
    },
    configure: {
      name: "Set up Main and SSH in DBeaver",
      text: "Create a PostgreSQL connection by host. Add SSH as a network handler, select public key authentication and choose the key file on your laptop. Use the public address only on the SSH tab."
    },
    test: "Use **Test tunnel configuration**, verify the host key and then use **Test Connection**. In the SQL editor check the database, schema and role before opening a table.",
    troubleshoot: "If the SSH test works but the driver reaches a local database, check for a hard-coded JDBC URL or a manually pinned local port. Use automatic port selection and reconnect the profile."
  },
  ru: {
    intro: "DBeaver умеет подобрать свободный локальный порт и запустить SSH при подключении к базе. Заполните отдельные поля хоста и порта, чтобы DBeaver мог сам подставить нужный порт.",
    prerequisite: "DBeaver Desktop с драйвером PostgreSQL, учётная запись для чтения базы и ключ SSH с разрешением на проброс к PostgreSQL на том же сервере.",
    prepare: {
      name: "Проверьте внутренний адрес базы",
      text: "С SSH-сервера проверьте локальный порт PostgreSQL. Включите обязательную аутентификацию и для локальных TCP-соединений. Ответ о готовности подтверждает только то, что сервер принимает запросы."
    },
    configure: {
      name: "Заполните Main и SSH в DBeaver",
      text: "Создайте подключение PostgreSQL по имени хоста. Добавьте SSH в настройках сети, выберите вход по ключу и укажите файл ключа на ноутбуке. Внешний адрес нужен только на вкладке SSH."
    },
    test: "Нажмите **Test tunnel configuration**, сверьте ключ хоста и выполните **Test Connection**. Перед открытием таблиц проверьте базу, схему и роль в редакторе SQL.",
    troubleshoot: "Если SSH работает, но драйвер открывает базу на ноутбуке, проверьте вручную заданный JDBC URL и локальный порт. Включите автоматический выбор порта и заново откройте подключение."
  }
} satisfies TcpContent

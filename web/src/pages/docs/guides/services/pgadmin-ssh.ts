import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://www.pgadmin.org/docs/pgadmin4/latest/server_dialog.html',
  local: "psql -h 127.0.0.1 -U report_reader -d demo -c \"SELECT current_database(), current_user\"",
  client: "Connection → Host name/address: 127.0.0.1\nPort: 5432\nMaintenance database: demo\nUsername: report_reader\nSSH Tunnel → Tunnel host: tcp.example.net\nTunnel port: 43452\nUsername: demo",
  check: "SELECT inet_server_addr(), inet_server_port(), current_database();",
  en: {
    intro: "The pgAdmin server dialog has separate credentials for PostgreSQL and SSH. The maintenance database must allow your database role to connect even if you only plan to browse one schema.",
    prerequisite: "pgAdmin 4 in desktop mode, a local SSH identity file, and a PostgreSQL role with CONNECT on `demo`. In this example PostgreSQL runs on the SSH host.",
    prepare: {
      name: "Test the maintenance database",
      text: "On the server, sign in to the intended database over TCP. Check the role and require authentication from loopback. Use this database for Maintenance database in pgAdmin."
    },
    configure: {
      name: "Register a server in pgAdmin",
      text: "Choose **Register → Server**, enter a display name and complete Connection. Under **SSH Tunnel** enable tunneling, select **Identity file** and browse to the local private key. Keep the key passphrase separate from the database password."
    },
    test: "Save the server, connect and open **Query Tool** on demo. The address and port shown by PostgreSQL belong to the database side of the connection.",
    troubleshoot: "If pgAdmin cannot read the identity file, check the file format and permissions. In server mode the tunnel starts on the pgAdmin host. Avoid uploading a personal key to a shared installation."
  },
  ru: {
    intro: "В окне регистрации сервера pgAdmin данные для входа в PostgreSQL и SSH задаются отдельно. Роли базы нужен доступ к служебной базе подключения, даже если вы хотите посмотреть только одну схему.",
    prerequisite: "pgAdmin 4 в настольном режиме, локальный файл ключа SSH и роль PostgreSQL с правом CONNECT для `demo`. PostgreSQL в примере работает на SSH-сервере.",
    prepare: {
      name: "Проверьте доступ к базе подключения",
      text: "На сервере войдите в нужную базу по TCP. Проверьте роль и обязательную аутентификацию с локального адреса. Эту базу укажите в поле Maintenance database в pgAdmin."
    },
    configure: {
      name: "Зарегистрируйте сервер в pgAdmin",
      text: "Выберите **Register → Server**, задайте имя и заполните Connection. На вкладке **SSH Tunnel** включите туннель, выберите **Identity file** и укажите локальный закрытый ключ. Парольная фраза ключа и пароль базы вводятся отдельно."
    },
    test: "Сохраните сервер, подключитесь и откройте **Query Tool** для demo. Адрес и порт в ответе относятся к стороне PostgreSQL.",
    troubleshoot: "Если pgAdmin не читает ключ, проверьте его формат и права файла. В серверном режиме туннель открывает машина с pgAdmin. Не загружайте личный ключ в общую установку."
  }
} satisfies TcpContent

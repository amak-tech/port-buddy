import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://dev.mysql.com/doc/workbench/en/wb-mysql-connections-methods-ssh.html',
  local: "mysql --protocol=TCP -h 127.0.0.1 -P 3306 -u report_reader -p -e \"SELECT CURRENT_USER()\"",
  client: "SSH Hostname: tcp.example.net:43452\nSSH Username: demo\nMySQL Hostname: 127.0.0.1\nMySQL Server Port: 3306\nUsername: report_reader\nDefault Schema: demo",
  check: "SELECT DATABASE(), CURRENT_USER(), @@port;",
  en: {
    intro: "Workbench can create the SSH forward itself. Enter two addresses in the connection profile and let the client manage the local socket. MySQL stays on the server’s loopback interface.",
    prerequisite: "MySQL Workbench on the laptop, a compatible SSH key and a restricted MySQL user with access to the `demo` schema.",
    prepare: {
      name: "Check the MySQL account over TCP",
      text: "On the server force TCP in the MySQL client. Enter the password at the prompt. Check which account MySQL selected for the loopback connection before configuring Workbench."
    },
    configure: {
      name: "Fill in the two sets of fields",
      text: "Create a connection with **Standard TCP/IP over SSH**. Enter the public host and port together in SSH Hostname. Choose your private key under SSH Key File. MySQL Hostname is resolved by the SSH host. The field values below are examples."
    },
    test: "Click **Test Connection** and check the SSH fingerprint. Open an SQL editor and verify the selected schema and the server’s own port. Workbench should manage the forward without a separate ssh command.",
    troubleshoot: "An SSH authentication error points to the key file or OS account. A MySQL `Access denied` message points to the database account and its host grants. Check which stage failed before changing credentials."
  },
  ru: {
    intro: "Workbench умеет самостоятельно создавать перенаправление SSH. В профиле соединения нужно указать два адреса, а локальный порт выберет клиент. MySQL остаётся на локальном интерфейсе сервера.",
    prerequisite: "MySQL Workbench на ноутбуке, совместимый ключ SSH и пользователь MySQL с ограниченными правами в схеме `demo`.",
    prepare: {
      name: "Проверьте вход в MySQL по TCP",
      text: "На сервере явно выберите протокол TCP в клиенте MySQL. Введите пароль по запросу. Перед настройкой Workbench проверьте, какую учётную запись MySQL выбрал для локального подключения."
    },
    configure: {
      name: "Заполните обе группы полей",
      text: "Создайте подключение **Standard TCP/IP over SSH**. В SSH Hostname укажите внешний хост вместе с портом. Выберите свой ключ в SSH Key File. Адрес MySQL Hostname используется на стороне сервера SSH. Пример заполнения приведён ниже."
    },
    test: "Нажмите **Test Connection** и сверьте отпечаток SSH. В редакторе SQL проверьте выбранную схему и порт самого сервера. Workbench создаёт перенаправление без отдельного запуска ssh.",
    troubleshoot: "При ошибке входа по SSH проверьте файл ключа и системную учётную запись. Если MySQL отвечает `Access denied`, проверьте пользователя базы и разрешённый для него хост. Уточните этап ошибки до смены пароля."
  }
} satisfies TcpContent

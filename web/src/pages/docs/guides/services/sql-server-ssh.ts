import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://learn.microsoft.com/en-us/sql/tools/sqlcmd/sqlcmd-utility?view=sql-server-ver17',
  local: "SELECT CONNECTIONPROPERTY('local_tcp_port') AS instance_port;",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:11433:127.0.0.1:1433 -p 43452 demo@tcp.example.net",
  check: "sqlcmd -S tcp:127.0.0.1,11433 -N -F db.lab.example -U report_reader -d demo -Q \"SELECT DB_NAME(), SUSER_SNAME()\"",
  en: {
    intro: "A named SQL Server instance can use a dynamic port. With a single TCP forward you need the instance’s actual listening port. SQL Server Browser discovery over UDP will not travel over this connection.",
    prerequisite: "SQL Server and SSH on one host, a fixed TCP port, a read-only SQL login, ODBC sqlcmd 18 or newer, and a trusted certificate for `db.lab.example`. Substitute the name in your certificate.",
    prepare: {
      name: "Find the instance port",
      text: "Run this query in an existing TCP session on the server. If it returns NULL, reconnect using TCP instead of shared memory. Replace 1433 below with the confirmed port."
    },
    configure: {
      name: "Forward the instance to your laptop",
      text: "Start the forward. In SSMS use `tcp:127.0.0.1,11433` for Server name. Require encryption, leave **Trust server certificate** off and set **Host name in certificate** to the database certificate name in SSMS 20 or later."
    },
    test: "In a second terminal use ODBC sqlcmd. The comma separates the address from the port. Supply your login password at the prompt. Check the selected database and identity.",
    troubleshoot: "For a certificate error, check the issuing CA and the name passed to `-F`. For a timeout, confirm the instance still listens on the configured TCP port after restart."
  },
  ru: {
    intro: "Именованный экземпляр SQL Server может использовать динамический порт. Для TCP-туннеля понадобится точный порт экземпляра. Поиск через SQL Server Browser по UDP через этот туннель не работает.",
    prerequisite: "SQL Server и SSH на одном узле, фиксированный порт TCP, логин SQL с правом чтения, ODBC sqlcmd версии 18 или новее и доверенный сертификат для `db.lab.example`. Подставьте имя из своего сертификата.",
    prepare: {
      name: "Уточните порт экземпляра",
      text: "Выполните запрос в открытом TCP-сеансе на сервере. Если вернулся NULL, переподключитесь по TCP вместо общей памяти. В примере замените 1433 на полученный порт."
    },
    configure: {
      name: "Пробросьте порт экземпляра на ноутбук",
      text: "Запустите проброс. В SSMS введите `tcp:127.0.0.1,11433` в поле имени сервера. Включите обязательное шифрование, оставьте **Trust server certificate** выключенным и задайте имя из сертификата базы в **Host name in certificate** в SSMS 20 или новее."
    },
    test: "Во втором терминале запустите ODBC sqlcmd. Порт отделяется от адреса запятой. Введите пароль по запросу и проверьте имя базы и логин.",
    troubleshoot: "При ошибке сертификата проверьте доверие к центру сертификации и имя после `-F`. При тайм-ауте проверьте, сохранился ли порт экземпляра после перезапуска."
  }
} satisfies TcpContent

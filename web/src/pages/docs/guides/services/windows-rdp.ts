import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc',
  local: "Test-NetConnection 127.0.0.1 -Port 3389",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:13389:127.0.0.1:3389 -p 43452 demo@tcp.example.net",
  check: "mstsc /v:127.0.0.1:13389",
  en: {
    intro: "Run OpenSSH Server and Remote Desktop on the same Windows host. On the client laptop, SSH creates a local socket for the Remote Desktop app. Only SSH needs a public TCP endpoint.",
    prerequisite: "A Windows edition that can host RDP, such as Pro, a permitted Remote Desktop user and working OpenSSH with local forwarding allowed. Keep NLA enabled.",
    prepare: {
      name: "Check the Windows listener",
      text: "On the Windows host run this PowerShell check. Confirm `TcpTestSucceeded` is true. Verify the account can connect from the LAN. Windows Home can run the client but cannot host the built-in RDP service."
    },
    configure: {
      name: "Create the local RDP endpoint",
      text: "On your laptop forward port `13389` to the Windows host’s loopback port `3389`. Keep this terminal open. A quiet terminal after authentication is expected because `-N` requests no remote shell."
    },
    test: "In a second Windows terminal start mstsc. Use your Windows sign-in account. Confirm the RDP certificate against the expected host before trusting it. Check the computer name inside the desktop session.",
    troubleshoot: "A connection error before the Windows sign-in screen often points to the SSH forward or a sleeping PC. If sign-in appears but access is refused, check Remote Desktop permissions and the account name. Leave NLA on while diagnosing."
  },
  ru: {
    intro: "На одном компьютере Windows работают OpenSSH Server и удалённый рабочий стол. На ноутбуке SSH создаёт локальный порт для клиента RDP. Снаружи доступен только SSH.",
    prerequisite: "Редакция Windows с поддержкой сервера RDP, например Pro, пользователь с правом удалённого входа и работающий OpenSSH с разрешённым локальным перенаправлением. Оставьте NLA включённой.",
    prepare: {
      name: "Проверьте порт на Windows",
      text: "На удалённом компьютере запустите проверку в PowerShell. Значение `TcpTestSucceeded` должно быть истинным. Проверьте вход из локальной сети. Windows Home поддерживает клиент, но не встроенный сервер RDP."
    },
    configure: {
      name: "Создайте локальный порт RDP",
      text: "На ноутбуке направьте порт `13389` на локальный порт `3389` компьютера Windows. Оставьте терминал открытым. После входа он может ничего не выводить, поскольку параметр `-N` отключает запуск оболочки."
    },
    test: "Во втором терминале Windows запустите mstsc. Войдите под учётной записью Windows. Прежде чем доверять сертификату RDP, сверьте его с сертификатом нужной машины. Проверьте имя компьютера внутри сеанса.",
    troubleshoot: "Если ошибка возникает до окна входа, проверьте перенаправление SSH и режим сна компьютера. Если окно открывается, но доступ запрещён, проверьте имя пользователя и права RDP. Не отключайте NLA при диагностике."
  }
} satisfies TcpContent

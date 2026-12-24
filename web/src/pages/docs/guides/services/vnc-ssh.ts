import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://tigervnc.org/doc/vncviewer.html',
  local: "ss -ltn 'sport = :5901'",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:15901:127.0.0.1:5901 -p 43452 demo@tcp.example.net",
  check: "vncviewer -ViewOnly 127.0.0.1::15901",
  en: {
    intro: "A VNC display number and a TCP port are different inputs. A server using the usual mapping for display `:1` listens on 5901, but your SSH client can present that desktop on another local port.",
    prerequisite: "A running authenticated VNC session on Linux, an SSH account allowed to forward to it and TigerVNC Viewer on the laptop.",
    prepare: {
      name: "Find the actual display port",
      text: "On the Linux host check the listening address for the intended VNC display. Expect a loopback address. If the VNC server assigns ports dynamically, use its session log to identify the correct port before continuing."
    },
    configure: {
      name: "Bind a viewer-only local port",
      text: "On the laptop map `15901` to the VNC listener on the SSH host. Keep the forwarding session open. If the server listens on a different port, change the last number in the forwarding rule."
    },
    test: "Start TigerVNC in view-only mode for the first test. The double colon selects an explicit TCP port. Authenticate to VNC and check that the expected session appears.",
    troubleshoot: "A single colon can make a viewer interpret your number as a display. Check the address syntax for your viewer. If SSH reports a refused channel, confirm the VNC session is still running for the intended user."
  },
  ru: {
    intro: "Номер дисплея VNC и номер TCP-порта задаются по-разному. Дисплей `:1` обычно доступен на 5901, а на клиентском компьютере SSH может принять соединение на другом порту.",
    prerequisite: "Запущенный сеанс VNC с авторизацией на Linux, учётная запись SSH с разрешением на перенаправление и TigerVNC Viewer на ноутбуке.",
    prepare: {
      name: "Уточните порт дисплея",
      text: "На Linux проверьте адрес, на котором VNC принимает подключения к выбранному дисплею. Ожидается локальный интерфейс. Если порт выбирается динамически, посмотрите журнал сеанса VNC."
    },
    configure: {
      name: "Настройте локальный порт для клиента",
      text: "На ноутбуке свяжите `15901` с портом VNC на сервере SSH. Оставьте соединение открытым. Если сервер использует другой порт, измените последнее число в правиле перенаправления."
    },
    test: "Для первого теста запустите TigerVNC в режиме просмотра. Двойное двоеточие задаёт точный TCP-порт. Авторизуйтесь в VNC и проверьте, что видите нужный рабочий стол.",
    troubleshoot: "С одним двоеточием клиент может принять число за номер дисплея. Проверьте синтаксис своего клиента. Если SSH сообщает об отказе при открытии канала, убедитесь, что сеанс VNC нужного пользователя ещё работает."
  }
} satisfies TcpContent

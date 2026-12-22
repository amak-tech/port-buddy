import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://manpages.debian.org/testing/picocom/picocom.1.en.html',
  local: "ls -l /dev/serial/by-id/",
  client: "ssh -t -p 43452 demo@tcp.example.net",
  check: "picocom --baud 115200 --databits 8 --parity n --stopbits 1 /dev/serial/by-id/usb-EXAMPLE",
  en: {
    intro: "A Linux computer next to the bench runs the serial terminal locally. Your laptop receives its output over SSH. This works for inspecting a log. Programs requiring a virtual COM port need a different setup.",
    prerequisite: "A non-critical test board with an existing receive-only adapter, picocom and an authorized Linux account. Opening a serial port can reset some boards via DTR or RTS. Check the wiring and device manual first.",
    prepare: {
      name: "Identify the USB adapter",
      text: "On the bench computer find the stable link for the adapter. Match its serial number to the label. Check the board’s documented baud rate and frame format before opening the port."
    },
    configure: {
      name: "Sign in to the bench computer",
      text: "Use a terminal on the laptop and request an interactive session. The TCP tunnel points to SSH on the Linux host. The serial device itself has no public network listener."
    },
    test: "In the remote shell replace `usb-EXAMPLE` with the actual link. This example uses 115200 baud and 8N1. Watch for a known log line without typing into the console. Press **Ctrl+A** then **Ctrl+X** to exit picocom.",
    troubleshoot: "Unreadable text often means the baud rate differs. For a locked port, check whether a logger already owns the adapter. Use its saved log instead of interrupting a running capture."
  },
  ru: {
    intro: "Последовательный терминал запускается на Linux-компьютере рядом со стендом. Ноутбук получает вывод через SSH. Так можно посмотреть журнал. Приложениям, которым нужен виртуальный COM-порт, потребуется другая схема.",
    prerequisite: "Некритичная тестовая плата с уже подключённым адаптером только для приёма, picocom и учётная запись Linux с доступом к порту. При открытии порта линии DTR или RTS могут перезагрузить плату. Сначала проверьте схему подключения и документацию устройства.",
    prepare: {
      name: "Найдите USB-адаптер",
      text: "На стендовом компьютере найдите постоянную ссылку на адаптер. Сверьте серийный номер с маркировкой. Перед открытием порта уточните скорость и формат кадра в документации платы."
    },
    configure: {
      name: "Войдите на стендовый компьютер",
      text: "В терминале ноутбука откройте интерактивный сеанс. TCP-туннель ведёт к SSH на Linux-компьютере. У самого последовательного порта нет внешнего сетевого адреса."
    },
    test: "В удалённой оболочке замените `usb-EXAMPLE` именем своей ссылки. В примере используется скорость 115200 бод и формат 8N1. Дождитесь знакомой строки журнала, не вводя команды в консоль. Для выхода из picocom нажмите **Ctrl+A**, затем **Ctrl+X**.",
    troubleshoot: "Если текст нечитаемый, проверьте скорость порта. Если порт занят, уточните, не работает ли уже программа записи. В таком случае откройте сохранённый журнал, оставив запись включённой."
  }
} satisfies TcpContent

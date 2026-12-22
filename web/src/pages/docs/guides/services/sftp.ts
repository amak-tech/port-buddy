import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://man.openbsd.org/sftp',
  local: "sftp -P 22 files@localhost",
  client: "sftp -P 43452 files@tcp.example.net",
  check: "lpwd\nls\nget report.txt\nbye",
  en: {
    intro: "SFTP runs over a single SSH connection. A file listing and a download both travel through the same TCP endpoint. This makes it practical for collecting a report from a computer behind NAT.",
    prerequisite: "An SFTP account restricted to a test directory containing `report.txt`, with a public key installed for that account.",
    prepare: {
      name: "Check the file view locally",
      text: "From the server, or another trusted client with its own authorized key, run the local test. Replace localhost with the server’s LAN address when needed. Run `ls`, confirm the report is visible, then type `bye`. Do not copy your laptop’s private key to the server."
    },
    configure: {
      name: "Set the port in your transfer client",
      text: "OpenSSH sftp uses uppercase `-P` for the port. In FileZilla Site Manager select SFTP, enter the hostname and port in separate fields and choose the key file for this account. Verify the host fingerprint on first use."
    },
    test: "At the `sftp>` prompt, inspect the local destination and download the report into an empty local directory. Check the resulting file against the original. The account does not need upload privileges for this task.",
    troubleshoot: "If login succeeds but a subsystem request fails, check whether SFTP is enabled for this account. A missing file after login often means the account starts inside a restricted root with different paths."
  },
  ru: {
    intro: "SFTP работает внутри одного соединения SSH. Список файлов и сами данные проходят через один TCP-порт. Так можно забрать отчёт с компьютера за NAT.",
    prerequisite: "Учётная запись SFTP с доступом только к тестовой папке с файлом `report.txt`. Для неё должен быть установлен открытый ключ.",
    prepare: {
      name: "Проверьте доступ к файлу локально",
      text: "Запустите проверку на сервере или с доверенного клиента с собственным разрешённым ключом. При необходимости замените localhost на адрес сервера в сети. Выполните `ls`, найдите отчёт и введите `bye`. Не копируйте закрытый ключ с ноутбука на сервер."
    },
    configure: {
      name: "Укажите порт в клиенте",
      text: "У клиента sftp порт указывается заглавной `-P`. В менеджере сайтов FileZilla выберите SFTP, укажите хост и порт в отдельных полях и выберите файл ключа для этой учётной записи. При первом подключении проверьте отпечаток хоста."
    },
    test: "В приглашении `sftp>` проверьте локальный каталог и скачайте отчёт в пустую папку. Сравните результат с оригиналом. Для такой проверки достаточно прав чтения.",
    troubleshoot: "Если вход успешен, но запуск подсистемы завершается ошибкой, проверьте доступность SFTP для пользователя. При отсутствии файла проверьте начальный каталог. Внутри изолированной папки пути могут отличаться от системных."
  }
} satisfies TcpContent

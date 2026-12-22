import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://kb.synology.com/en-global/DSM/help/DSM/AdminCenter/file_ftp_sftp',
  local: "sftp -P 22 reports@192.168.1.70",
  client: "sftp -J demo@tcp.example.net:43452 -P 22 reports@192.168.1.70",
  check: "ls -l Reports\nget Reports/test.txt\nbye",
  en: {
    intro: "SFTP is useful when you need a few files from a NAS. The client can list a permitted share and download a report without opening the DSM web console or publishing SMB port 445.",
    prerequisite: "A NAS you administer, a non-admin SFTP account with read access only to a test share, and a separate SSH server on its LAN running Port Buddy. Allow the SSH user to forward only to the NAS SFTP port.",
    prepare: {
      name: "Check SFTP in DSM",
      text: "In **Control Panel → File Services → FTP**, check SFTP and its port. Test from the LAN. Use `pwd` and `ls` to find the actual path, then `bye`. Replace the IP and port below. Do not enable an administrator shell for file transfers."
    },
    configure: {
      name: "Open the NAS file transfer session",
      text: "On the laptop, use OpenSSH sftp from an empty directory. The address after `-J` belongs to the SSH jump host. The final account, private IP and `-P` port belong to the NAS. Verify both fingerprints independently."
    },
    test: "At the `sftp>` prompt use the path you found earlier. Check the downloaded file size against the share. Confirm that unrelated shares are inaccessible.",
    troubleshoot: "If the login works but the directory is missing, check effective group permissions and the account’s SFTP root. If the NAS offers other SSH services on this port, review access to those services too."
  },
  ru: {
    intro: "SFTP удобен, когда с NAS нужно забрать несколько файлов. Клиент позволяет посмотреть доступную папку и скачать отчёт без публикации панели DSM или порта SMB 445.",
    prerequisite: "Ваш NAS, учётная запись SFTP без прав администратора с доступом на чтение только к тестовой папке и отдельный SSH-сервер с Port Buddy в той же сети. Разрешите пользователю SSH проброс только к порту SFTP на NAS.",
    prepare: {
      name: "Проверьте SFTP в DSM",
      text: "В **Панели управления → Файловые службы → FTP** проверьте SFTP и его порт. Подключитесь из локальной сети. Командами `pwd` и `ls` определите путь, затем введите `bye`. Замените IP и порт в примерах. Для передачи файлов не включайте командную оболочку администратора."
    },
    configure: {
      name: "Откройте сеанс передачи файлов",
      text: "На ноутбуке запустите sftp из OpenSSH в пустом каталоге. После `-J` указан промежуточный SSH-сервер. Последняя учётная запись, внутренний IP и порт после `-P` относятся к NAS. Сверьте оба отпечатка ключей по отдельности."
    },
    test: "В приглашении `sftp>` используйте найденный ранее путь. Сравните размер скачанного файла с оригиналом. Проверьте, что посторонние папки недоступны.",
    troubleshoot: "Если вход работает, но папки нет, проверьте итоговые права групп и корневой каталог SFTP. Если на том же порту доступны другие службы SSH, проверьте права доступа и к ним."
  }
} satisfies TcpContent

import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://man.openbsd.org/ssh',
  local: "ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub",
  client: "ssh -p 43452 demo@tcp.example.net",
  check: "hostname && whoami",
  en: {
    intro: "Your server starts an outbound connection to Port Buddy, so you can use a regular OpenSSH client from another network. The router needs no inbound forwarding rule. The SSH daemon still decides who can log in.",
    prerequisite: "A Linux server you administer, a dedicated non-root account named `demo` in this example, and a working SSH key on your laptop.",
    prepare: {
      name: "Record the server fingerprint",
      text: "At the server console, print the fingerprint of its public Ed25519 host key. Keep it on the laptop through a trusted channel. If your server uses another key type, use the matching public key file. Test a key-based login on your LAN before continuing."
    },
    configure: {
      name: "Connect from your laptop",
      text: "Use the assigned port with lowercase `-p`. Compare the fingerprint displayed by SSH with the one you recorded before accepting it. If you keep several identities, select yours with `-i` followed by the local private key file path."
    },
    test: "In the remote shell, check the machine name and account. Exit, reconnect using the same address and confirm the host key is recognized. A shell on the wrong machine means you should stop and check the tunnel target.",
    troubleshoot: "A timeout suggests checking the running CLI and public port. For `Permission denied (publickey)` check the username and authorized key. If the host key changes, verify the new fingerprint independently before updating the saved entry."
  },
  ru: {
    intro: "Сервер сам устанавливает исходящее соединение с Port Buddy. С другой сети можно войти обычным клиентом OpenSSH без настройки проброса на роутере. Права входа по-прежнему проверяет SSH-сервер.",
    prerequisite: "Ваш Linux-сервер, отдельная учётная запись без прав root (в примере `demo`) и рабочий ключ SSH на ноутбуке.",
    prepare: {
      name: "Запишите отпечаток ключа сервера",
      text: "В консоли сервера выведите отпечаток открытого ключа хоста Ed25519. Передайте его на ноутбук по доверенному каналу. Если сервер использует другой тип ключа, выберите соответствующий файл открытого ключа. Сначала проверьте вход по ключу внутри локальной сети."
    },
    configure: {
      name: "Подключитесь с ноутбука",
      text: "Укажите выданный порт после строчной `-p`. Сверьте отпечаток в приглашении SSH с записанным ранее и только затем подтвердите подключение. Если ключей несколько, добавьте `-i` с локальным путём к нужному закрытому ключу."
    },
    test: "В удалённой оболочке проверьте имя машины и пользователя. Выйдите и подключитесь повторно по тому же адресу. SSH должен узнать ключ сервера. Если открылась другая машина, остановите туннель и проверьте его назначение.",
    troubleshoot: "При тайм-ауте проверьте работающий CLI и внешний порт. При `Permission denied (publickey)` проверьте имя пользователя и разрешённый ключ. При смене ключа хоста подтвердите новый отпечаток по независимому каналу до обновления сохранённой записи."
  }
} satisfies TcpContent

import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '192.168.1.50:22',
  source: 'https://www.raspberrypi.com/documentation/computers/remote-access.html',
  local: "ssh demo@192.168.1.50",
  client: "ssh -p 43452 demo@tcp.example.net",
  check: "cat /proc/device-tree/model && echo && uptime",
  en: {
    intro: "An always-on computer on the same network can run Port Buddy for the Pi. SSH still terminates on the Pi, so you can use a minimal Raspberry Pi OS image without installing the CLI on the board.",
    prerequisite: "SSH enabled in Raspberry Pi OS, a public key set for the user you created in Imager, and a LAN address reserved for the board. Replace `192.168.1.50` below.",
    prepare: {
      name: "Confirm the board on your LAN",
      text: "From your laptop on Wi-Fi, log in with the username you configured. Compare the host fingerprint with the one on the Pi console. Check the hostname and exit."
    },
    configure: {
      name: "Reconnect from another network",
      text: "On the laptop switch to another network, such as a phone hotspot. The public hostname is new to SSH but the Pi must present the same key for the same algorithm as on the LAN."
    },
    test: "Read the board model from the device tree and check uptime. These commands run on the Pi. You should see the model printed on the board.",
    troubleshoot: "If local login works but the forward fails, check whether the CLI machine can reach the Pi on port 22. A guest Wi-Fi network may isolate devices. A changed fingerprint can indicate the LAN address was reassigned."
  },
  ru: {
    intro: "Port Buddy можно запустить на постоянно включённом компьютере в той же сети. SSH-соединение завершается на самой плате, поэтому на Raspberry Pi OS Lite можно обойтись без установки CLI.",
    prerequisite: "Включённый SSH в Raspberry Pi OS, открытый ключ пользователя, созданного в Imager, и закреплённый за платой адрес в локальной сети. Замените `192.168.1.50` своим адресом.",
    prepare: {
      name: "Проверьте плату в локальной сети",
      text: "Подключитесь с ноутбука по Wi-Fi под созданным пользователем. Сверьте отпечаток ключа с тем, который показывает локальная консоль Raspberry Pi. Проверьте имя машины и выйдите."
    },
    configure: {
      name: "Подключитесь из другой сети",
      text: "Переключите ноутбук на другую сеть, например на точку доступа телефона. Для SSH это новое имя хоста, но при том же алгоритме плата должна показать тот же ключ, что и в локальной сети."
    },
    test: "Посмотрите модель платы в дереве устройств и время работы. Выполните команды на Raspberry Pi и сравните вывод с маркировкой на плате.",
    troubleshoot: "Если локальный вход работает, проверьте доступ к порту 22 платы именно с компьютера, где запущен CLI. Гостевая сеть Wi-Fi может изолировать устройства. Смена отпечатка бывает признаком того, что адрес выдали другой машине."
  }
} satisfies TcpContent

import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://mosquitto.org/man/mosquitto_sub-1.html',
  local: "mosquitto_sub -h 127.0.0.1 -p 1883 -t lab/status -C 1 -W 30 -R -v",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:11883:127.0.0.1:1883 -p 43452 demo@tcp.example.net",
  check: "mosquitto_sub -h 127.0.0.1 -p 11883 -t lab/status -C 1 -W 30 -R -v",
  en: {
    intro: "A lab sensor already sends a heartbeat to `lab/status`. A short subscription lets you see the next update while the broker stays bound to loopback. No commands need to be sent to the device.",
    prerequisite: "Mosquitto on the SSH host and mosquitto_sub on both computers. Configure a subscriber allowed to read only this topic. Store credentials in each user’s protected client configuration file, outside shell history.",
    prepare: {
      name: "Check the publishing interval",
      text: "On the broker host, wait up to 30 seconds for a fresh message. Increase `-W` for a slower sensor. The `-R` flag skips retained messages delivered on subscription."
    },
    configure: {
      name: "Forward only the broker listener",
      text: "On the laptop use 11883 to avoid a conflict with a local test broker. Allow the SSH user to forward only to the intended listener. Keep this terminal open."
    },
    test: "Run the subscriber in a second terminal. Compare the topic and the sensor timestamp or sequence number with the earlier sample. The subscriber exits after one message.",
    troubleshoot: "For a timeout, check the sensor interval and exact topic case. For an authorization failure, check the subscriber credentials and topic ACL. Keep anonymous access disabled."
  },
  ru: {
    intro: "Датчик на стенде уже отправляет сигнал в `lab/status`. Короткая подписка покажет следующее обновление, а брокер останется доступным только на локальном интерфейсе. Отправлять команды устройству не потребуется.",
    prerequisite: "Mosquitto на SSH-сервере и mosquitto_sub на обоих компьютерах. Разрешите подписчику только чтение этого топика. Сохраните данные входа в защищённом файле настроек клиента для каждого пользователя, чтобы они не попали в историю команд.",
    prepare: {
      name: "Проверьте интервал публикаций",
      text: "На машине с брокером подождите свежее сообщение до 30 секунд. Для медленного датчика увеличьте `-W`. Флаг `-R` исключает сохранённые сообщения, которые брокер выдаёт при подписке."
    },
    configure: {
      name: "Пробросьте только порт брокера",
      text: "На ноутбуке используйте 11883, чтобы избежать конфликта с локальным брокером. Разрешите пользователю SSH проброс только к нужному порту. Оставьте терминал открытым."
    },
    test: "Запустите подписчика во втором терминале. Сравните топик и время или порядковый номер показания с предыдущим образцом. После одного сообщения клиент завершит работу.",
    troubleshoot: "При тайм-ауте проверьте интервал отправки и регистр символов топика. При отказе в доступе проверьте учётные данные и права на топик. Оставьте анонимный доступ выключенным."
  }
} satisfies TcpContent

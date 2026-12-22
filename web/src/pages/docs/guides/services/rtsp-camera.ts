import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://ffmpeg.org/ffmpeg-protocols.html#rtsp',
  local: "vlc --rtsp-tcp rtsp://192.168.1.60:554/stream1",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18554:192.168.1.60:554 -p 43452 demo@tcp.example.net",
  check: "vlc --rtsp-tcp rtsp://127.0.0.1:18554/stream1",
  en: {
    intro: "Some cameras accept RTSP commands over TCP but send video over separate UDP ports. Use interleaved mode to carry the media on the same TCP connection. This example keeps the camera’s admin interface private.",
    prerequisite: "Your own test camera with a non-sensitive scene, a viewer account, VLC with Live555 and an SSH host on a trusted camera network. SSH encryption ends at that host. Plain RTSP remains unencrypted on the LAN.",
    prepare: {
      name: "Test the camera stream on the LAN",
      text: "Use a low-bitrate stream. Replace the address, port and `/stream1` path with values from your camera settings. Enter the credentials in the VLC prompt. Check playback over TCP before closing the local viewer."
    },
    configure: {
      name: "Forward the camera port from the SSH host",
      text: "Run Port Buddy on the SSH host. On the laptop start this forward. Its destination is the private camera IP as seen by the SSH host. Restrict the SSH account to this destination."
    },
    test: "From a second terminal start VLC with the same stream path and the laptop port. Verify live motion for a few seconds and close the viewer to limit bandwidth use.",
    troubleshoot: "If login works but video is blank, check the camera supports interleaved RTP over TCP. UDP-only streams need a different transport. For a 404 response, check the exact stream path."
  },
  ru: {
    intro: "Некоторые камеры принимают команды RTSP по TCP, а видео передают по отдельным портам UDP. В режиме interleaved медиапоток идёт внутри того же TCP-соединения. Панель управления камерой остаётся в локальной сети.",
    prerequisite: "Ваша тестовая камера без людей и конфиденциальных данных в кадре, учётная запись для просмотра, VLC с Live555 и SSH-сервер в доверенной сети камеры. Шифрование SSH заканчивается на этом сервере. Обычный RTSP внутри сети остаётся незашифрованным.",
    prepare: {
      name: "Проверьте поток в локальной сети",
      text: "Выберите поток с низким битрейтом. Замените адрес, порт и путь `/stream1` значениями из настроек камеры. Введите данные входа по запросу VLC. Проверьте воспроизведение по TCP и закройте локальный плеер."
    },
    configure: {
      name: "Настройте проброс к порту камеры через SSH",
      text: "Запустите Port Buddy на SSH-сервере. На ноутбуке выполните команду ниже. Адрес назначения — внутренний IP камеры, доступный с SSH-сервера. Разрешите учётной записи SSH проброс только к этому адресу и порту."
    },
    test: "Во втором терминале запустите VLC с тем же путём и локальным портом ноутбука. Несколько секунд понаблюдайте за движением в кадре и закройте плеер, чтобы ограничить расход трафика.",
    troubleshoot: "Если вход работает, а видео нет, проверьте поддержку interleaved RTP по TCP на камере. Для потоков только по UDP нужен другой транспорт. При ответе 404 уточните путь к потоку."
  }
} satisfies TcpContent

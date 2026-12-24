import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://www.mongodb.com/docs/mongodb-shell/connect/',
  local: "mongosh \"mongodb://127.0.0.1:27017/demo\" --username reader --authenticationDatabase admin",
  client: "ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:27018:127.0.0.1:27017 -p 43452 demo@tcp.example.net",
  check: "mongosh \"mongodb://127.0.0.1:27018/demo?directConnection=true\" --username reader --authenticationDatabase admin",
  en: {
    intro: "A single SSH forward is a good fit for one development instance. The examples connect to the `demo` database with a reader created in `admin`. Those two database names serve different roles.",
    prerequisite: "A standalone MongoDB instance with access control enabled, mongosh and a database user with read permission on `demo`.",
    prepare: {
      name: "Verify credentials on the server",
      text: "Open mongosh locally, supply the password at the prompt and check the selected database. Replace `admin` with the database where the user was created. Keep passwords out of the connection URI."
    },
    configure: {
      name: "Create a single-node connection",
      text: "On the laptop forward `27018` to the MongoDB listener. The target address is evaluated on the SSH host. For a container use the port published on that host’s loopback interface."
    },
    test: "In a second terminal connect through the local endpoint. Run `db.runCommand({ ping: 1 })` to check reachability, then `db.getCollectionNames()` to confirm the intended read access. A ping alone does not establish data permissions.",
    troubleshoot: "If errors name other MongoDB hosts, check whether you selected a replica set. Pinning one host is only for a single-node test. Normal replica-set failover requires clients to reach all advertised members."
  },
  ru: {
    intro: "Одного перенаправления SSH достаточно для отдельного тестового экземпляра. В примере данные находятся в `demo`, а пользователь с правами чтения создан в `admin`. У этих баз разные задачи.",
    prerequisite: "Отдельный экземпляр MongoDB с включённым контролем доступа, mongosh и пользователь с правом чтения `demo`.",
    prepare: {
      name: "Проверьте учётную запись на сервере",
      text: "Откройте mongosh локально, введите пароль по запросу и проверьте выбранную базу. Вместо `admin` укажите базу, где создан пользователь. Не помещайте пароль в строку подключения."
    },
    configure: {
      name: "Настройте подключение к одному узлу",
      text: "На ноутбуке направьте `27018` к MongoDB. Адрес назначения относится к серверу SSH. Если база в контейнере, используйте порт, опубликованный на локальном интерфейсе хоста."
    },
    test: "Во втором терминале подключитесь через локальный порт. Выполните `db.runCommand({ ping: 1 })` для проверки связи и `db.getCollectionNames()` для проверки доступа. Одного ping недостаточно для подтверждения прав на данные.",
    troubleshoot: "Если в ошибках указаны другие серверы MongoDB, проверьте тип кластера. Привязка к одному хосту подходит для проверки одного узла. Для штатного переключения реплик клиенту нужен доступ ко всем объявленным участникам."
  }
} satisfies TcpContent

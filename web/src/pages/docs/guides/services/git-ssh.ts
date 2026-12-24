import type { TcpContent } from '../serviceContent'

export default {
  transport: 'tcp',
  target: '22',
  source: 'https://git-scm.com/docs/git-clone',
  local: "git -C /srv/git/demo.git rev-parse --is-bare-repository",
  client: "git ls-remote ssh://git@tcp.example.net:43452/srv/git/demo.git",
  check: "git clone ssh://git@tcp.example.net:43452/srv/git/demo.git demo-copy",
  en: {
    intro: "The short Git address `git@host:team/demo.git` uses the colon for a path. When your public SSH port differs from the default, the full URL format makes the port unambiguous.",
    prerequisite: "An existing bare repository at `/srv/git/demo.git` and a read-only Git SSH identity. For Gitea or GitLab use the SSH username and repository path from its clone dialog.",
    prepare: {
      name: "Check the repository location",
      text: "In this example the Git service listens on the server’s SSH port. Check that its local path resolves to a bare repository. A hosted Git service may use virtual paths such as `team/demo.git` instead."
    },
    configure: {
      name: "Request only the remote references",
      text: "Run the command on the developer workstation. Compare the SSH host key with the server’s fingerprint. For a populated repository, this should print commit IDs and ref names before you download any files."
    },
    test: "Clone into a new directory. Check the recorded origin with `git remote -v` inside the clone. Keep the same reserved TCP endpoint for future fetches, or update the origin if it changes.",
    troubleshoot: "If SSH accepts the key but Git says the repository is missing, check the server’s path conventions and repository permissions. A restricted Git account may deliberately reject an interactive shell while allowing Git commands."
  },
  ru: {
    intro: "В коротком адресе `git@host:team/demo.git` двоеточие отделяет путь. Если внешний порт SSH отличается от стандартного, укажите его в полном URL репозитория.",
    prerequisite: "Существующий bare-репозиторий `/srv/git/demo.git` и ключ SSH для чтения Git. В Gitea или GitLab возьмите имя пользователя SSH и путь из окна клонирования.",
    prepare: {
      name: "Проверьте путь репозитория",
      text: "Здесь Git доступен через SSH-порт сервера. Убедитесь, что по локальному пути находится bare-репозиторий. Сервис с собственным интерфейсом Git может использовать виртуальный путь вроде `team/demo.git`."
    },
    configure: {
      name: "Запросите список ссылок Git",
      text: "Выполните команду на рабочей машине. Сравните ключ хоста SSH с отпечатком сервера. Если в репозитории есть коммиты, Git покажет их идентификаторы и имена ссылок до скачивания файлов."
    },
    test: "Клонируйте проект в новый каталог. Внутри него проверьте адрес origin командой `git remote -v`. Для последующих загрузок используйте тот же зарезервированный адрес или обновите origin при его смене.",
    troubleshoot: "Если SSH принимает ключ, но Git не находит репозиторий, проверьте формат пути и права на проект. Ограниченная учётная запись Git может разрешать команды Git и запрещать интерактивную оболочку."
  }
} satisfies TcpContent

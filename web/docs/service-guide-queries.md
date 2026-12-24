# Service guide search queries

The December 2026 selection uses English and Russian Google autocomplete suggestions and searches for developer documentation. Suggestions show how people phrase a task. They do not provide monthly volumes or a ranking. The second and third columns are editorial targets for the two languages. Each guide links to the service developer’s instructions.

| Guide slug under `/docs/guides/` | English search intent | Russian search intent |
| --- | --- | --- |
| github-webhook | test GitHub webhook locally | проверка вебхука GitHub на localhost |
| gitlab-webhook | GitLab webhook localhost | вебхук GitLab для merge request |
| bitbucket-webhook | Bitbucket webhook payload | вебхук Bitbucket при push |
| n8n-webhook | n8n webhook localhost | локальный n8n и тестовый URL вебхука |
| notion-webhook | Notion webhook verification token | подтверждение вебхука Notion |
| trello-webhook | create Trello webhook | Trello webhook ошибка HEAD |
| bitrix24-webhook | Bitrix24 outbound webhook example | Битрикс24 исходящий вебхук |
| amocrm-webhook | amoCRM deal status webhook | вебхук amoCRM при смене этапа |
| calendly-webhook | Calendly webhook signing key | проверка подписи вебхука Calendly |
| discord-interactions | Discord interactions endpoint URL | подтверждение адреса бота Discord |
| slack-events | Slack event subscriptions challenge | Slack Events API проверка URL |
| whatsapp-webhook | test WhatsApp webhook locally | webhook WhatsApp Business на localhost |
| twilio-sms | Twilio incoming SMS webhook | приём SMS через вебхук Twilio |
| zoom-webhook | Zoom webhook URL validation | проверка URL вебхука Zoom |
| vk-callback-api | VK Callback API confirmation | Callback API бот ВК |
| shopify-webhook | Shopify webhook test | проверка вебхука Shopify |
| paypal-webhook | PayPal webhook localhost | симулятор вебхуков PayPal |
| yookassa-webhook | YooKassa HTTP notifications | вебхук ЮKassa |
| home-assistant | Home Assistant remote access | Home Assistant удалённый доступ |
| jellyfin | Jellyfin remote access without VPN | удалённый доступ к Jellyfin |

Use the same slug under `/ru/docs/guides/`. Compare impressions and clicks for each language separately after indexing. Queries for Stripe and Telegram already have dedicated pages under `/use-cases/`.

## TCP connections

Google autocomplete surfaced both broad tasks (for example, “ssh behind nat” and “удаленный доступ к nas synology”) and client-specific questions (“pgadmin ssh tunnel identity file”). The following targets group related suggestions by the job the reader wants to complete. The two columns are localized search intents, not exact-match volume data.

| Guide slug | English search intent | Russian search intent |
| --- | --- | --- |
| ssh-behind-nat | SSH behind CGNAT | подключение по SSH без белого IP |
| sftp | SFTP custom port | подключение по SFTP с указанием порта |
| git-ssh | git clone SSH custom port | git clone по SSH с нестандартным портом |
| windows-rdp | remote desktop behind NAT | RDP без статического IP |
| vnc-ssh | SSH tunnel VNC | VNC через SSH |
| postgresql-ssh | psql SSH tunnel | удалённое подключение к PostgreSQL через SSH |
| mysql-workbench | MySQL Workbench SSH tunnel | подключение MySQL Workbench через SSH |
| mongodb-ssh | MongoDB SSH tunnel connection | подключение к MongoDB через SSH |
| redis-ssh | redis-cli SSH tunnel | удалённое подключение к Redis |
| sql-server-ssh | SQL Server Management Studio SSH tunnel | удалённое подключение к SQL Server |
| dbeaver-ssh | DBeaver SSH tunnel Postgres | настройка SSH-туннеля в DBeaver |
| pgadmin-ssh | pgAdmin SSH tunnel identity file | как настроить SSH-туннель в pgAdmin 4 |
| raspberry-pi-ssh | remote access Raspberry Pi SSH | удалённый доступ к Raspberry Pi |
| synology-sftp | Synology NAS remote file access | удалённый доступ к NAS Synology |
| mqtt-ssh | Mosquitto remote access | подключение к удалённому MQTT-брокеру |
| rtsp-camera | RTSP over TCP VLC | удалённый доступ к камере по RTSP через VLC |
| serial-console | remote serial console Linux | чтение последовательного порта через SSH |

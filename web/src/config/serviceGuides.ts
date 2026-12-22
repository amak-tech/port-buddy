import { t } from '../i18n'

export const TCP_GROUPS = [
  { id: 'remote', label: t("Remote access") },
  { id: 'databases', label: t("Databases") },
  { id: 'equipment', label: t("Remote equipment") },
] as const

export const SERVICE_GROUPS = [
  { id: 'development', label: t("Code hosting") },
  { id: 'automation', label: t("Automation") },
  { id: 'crm', label: t("CRM and scheduling") },
  { id: 'messaging', label: t("Bots and messaging") },
  { id: 'commerce', label: t("Stores and payments") },
  { id: 'selfHosted', label: t("Self-hosted services") },
  ...TCP_GROUPS
] as const

type ServiceGroup = typeof SERVICE_GROUPS[number]['id']

export type ServiceGuide = {
  slug: string
  path: string
  group: ServiceGroup
  label: string
  title: string
  description: string
}

const guides: Omit<ServiceGuide, 'path'>[] = [
  {
    slug: 'github-webhook', group: 'development', label: "GitHub",
    title: t("Test a GitHub webhook on localhost"),
    description: t("Deliver a repository ping and a push to a local endpoint, check the signature and replay a delivery from GitHub.")
  },
  {
    slug: 'gitlab-webhook', group: 'development', label: "GitLab",
    title: t("Test a GitLab project webhook on localhost"),
    description: t("Send a merge request event from GitLab to a local listener, verify the correct token type and inspect the delivery in Recent events.")
  },
  {
    slug: 'bitbucket-webhook', group: 'development', label: "Bitbucket Cloud",
    title: t("Receive Bitbucket Cloud push webhooks locally"),
    description: t("Forward a Bitbucket Cloud push to localhost, inspect the repo:push payload and distinguish a new branch from a deleted one.")
  },
  {
    slug: 'n8n-webhook', group: 'automation', label: "n8n",
    title: t("Test a local n8n webhook without exposing the editor"),
    description: t("Send a POST to a local n8n workflow through a single Caddy route. Learn when to use the test URL and how to switch to production.")
  },
  {
    slug: 'notion-webhook', group: 'automation', label: "Notion",
    title: t("Verify a Notion webhook on localhost"),
    description: t("Receive the Notion verification token, confirm the subscription and test a page.content_updated event with a private test page.")
  },
  {
    slug: 'trello-webhook', group: 'automation', label: "Trello",
    title: t("Create a Trello webhook for a local board listener"),
    description: t("Pass Trello’s HEAD check, register a board callback and catch a card moving between lists without polling the API.")
  },
  {
    slug: 'bitrix24-webhook', group: 'crm', label: t("Bitrix24"),
    title: t("Test a Bitrix24 outgoing webhook on localhost"),
    description: t("Catch ONCRMDEALUPDATE in your local app, check the Bitrix24 application token and identify the deal that changed.")
  },
  {
    slug: 'amocrm-webhook', group: 'crm', label: "amoCRM",
    title: t("Receive amoCRM deal status webhooks locally"),
    description: t("Capture an amoCRM pipeline move in a local handler. Parse nested form data and compare old_status_id with status_id.")
  },
  {
    slug: 'calendly-webhook', group: 'crm', label: "Calendly",
    title: t("Test signed Calendly webhooks on localhost"),
    description: t("Use Calendly’s endpoint tester to deliver an invitee.created event to your local booking integration without scheduling a meeting.")
  },
  {
    slug: 'discord-interactions', group: 'messaging', label: "Discord",
    title: t("Set a Discord Interactions Endpoint URL on localhost"),
    description: t("Verify Discord’s signed PING, return a PONG and test a slash command against a local HTTP endpoint through Port Buddy.")
  },
  {
    slug: 'slack-events', group: 'messaging', label: "Slack",
    title: t("Verify a Slack Events API Request URL on localhost"),
    description: t("Respond to Slack’s URL verification challenge and receive an app_mention event in a local bot without polling.")
  },
  {
    slug: 'whatsapp-webhook', group: 'messaging', label: "WhatsApp Cloud API",
    title: t("Test WhatsApp Cloud API webhooks on localhost"),
    description: t("Handle Meta’s GET challenge, validate signed POST deliveries and distinguish messages from WhatsApp delivery status updates.")
  },
  {
    slug: 'twilio-sms', group: 'messaging', label: "Twilio SMS",
    title: t("Receive a Twilio SMS webhook on localhost"),
    description: t("Forward an incoming Twilio SMS to a local handler, validate the public URL and return empty TwiML without sending a reply.")
  },
  {
    slug: 'zoom-webhook', group: 'messaging', label: "Zoom",
    title: t("Pass Zoom webhook URL validation on localhost"),
    description: t("Answer endpoint.url_validation, verify signed Zoom events and catch a meeting.started notification on your computer.")
  },
  {
    slug: 'vk-callback-api', group: 'messaging', label: "VK Callback API",
    title: t("Connect VK Callback API to a local bot"),
    description: t("Confirm a VK community server, check the secret and receive a message_new event while developing a bot locally.")
  },
  {
    slug: 'shopify-webhook', group: 'commerce', label: "Shopify",
    title: t("Send a Shopify test webhook to localhost"),
    description: t("Use Shopify’s Send test action to check a product update, validate the original request body and diagnose local HMAC failures.")
  },
  {
    slug: 'paypal-webhook', group: 'commerce', label: "PayPal",
    title: t("Test a local PayPal webhook with the simulator"),
    description: t("Send a mock PayPal capture event to localhost over HTTPS and understand why it never appears in the app’s event history.")
  },
  {
    slug: 'yookassa-webhook', group: 'commerce', label: t("YooKassa"),
    title: t("Test YooKassa HTTP notifications on localhost"),
    description: t("Receive payment.succeeded from a YooKassa test shop, check the payment through the API and handle duplicate notifications.")
  },
  {
    slug: 'home-assistant', group: 'selfHosted', label: "Home Assistant",
    title: t("Test Home Assistant remote access without port forwarding"),
    description: t("Try the Home Assistant dashboard over HTTPS from a phone. Check proxy settings and live updates on an isolated test instance.")
  },
  {
    slug: 'jellyfin', group: 'selfHosted', label: "Jellyfin",
    title: t("Check Jellyfin remote access without port forwarding"),
    description: t("Open Jellyfin from outside your home network and check the server URL, user permissions and a small library request over HTTPS.")
  },
  {
    slug: 'ssh-behind-nat', group: 'remote', label: "SSH",
    title: t("SSH behind NAT without forwarding a router port"),
    description: t("Reach your Linux server behind CGNAT, confirm its SSH host key and log in with a key pair using the TCP port assigned by Port Buddy.")
  },
  {
    slug: 'sftp', group: 'remote', label: "SFTP",
    title: t("Transfer files over SFTP on a custom port"),
    description: t("Connect with OpenSSH sftp or FileZilla, select the correct remote port and verify a download from a restricted test directory.")
  },
  {
    slug: 'git-ssh', group: 'remote', label: t("Git over SSH"),
    title: t("Clone a private Git repository over SSH on a custom port"),
    description: t("Use an ssh:// remote URL for a self-hosted Git server and check read access with git ls-remote before downloading the repository.")
  },
  {
    slug: 'windows-rdp', group: 'remote', label: "Windows RDP",
    title: t("Use Windows Remote Desktop behind CGNAT over SSH"),
    description: t("Forward RDP through SSH and connect with mstsc on a local port. Keep TCP 3389 private and Network Level Authentication enabled.")
  },
  {
    slug: 'vnc-ssh', group: 'remote', label: "VNC",
    title: t("Connect to a VNC desktop through an SSH tunnel"),
    description: t("Reach a Linux desktop with TigerVNC Viewer. Map display :1 to a local TCP port and keep the VNC server bound to loopback.")
  },
  {
    slug: 'postgresql-ssh', group: 'databases', label: "PostgreSQL",
    title: t("Connect to PostgreSQL through an SSH tunnel with psql"),
    description: t("Use psql over a local SSH forward, check which database answered and see when a direct PostgreSQL tunnel with verified TLS is appropriate.")
  },
  {
    slug: 'mysql-workbench', group: 'databases', label: "MySQL Workbench",
    title: t("Connect MySQL Workbench over SSH behind NAT"),
    description: t("Configure Standard TCP/IP over SSH in MySQL Workbench. Separate the public SSH endpoint from the private MySQL hostname and port.")
  },
  {
    slug: 'mongodb-ssh', group: 'databases', label: "MongoDB",
    title: t("Connect mongosh to a remote MongoDB server over SSH"),
    description: t("Reach a standalone MongoDB instance through a local port, choose the authentication database and check the connection with mongosh.")
  },
  {
    slug: 'redis-ssh', group: 'databases', label: "Redis",
    title: t("Connect redis-cli through a private SSH forward"),
    description: t("Check a remote Redis instance with PING and a read-only ACL user while keeping port 6379 off the public internet.")
  },
  {
    slug: 'sql-server-ssh', group: 'databases', label: "SQL Server",
    title: t("Connect to SQL Server through SSH with sqlcmd or SSMS"),
    description: t("Use a fixed TCP port for SQL Server behind NAT, set the certificate name in SSMS and verify the database and login with sqlcmd.")
  },
  {
    slug: 'dbeaver-ssh', group: 'databases', label: "DBeaver",
    title: t("Set up an SSH tunnel in DBeaver for PostgreSQL"),
    description: t("Connect DBeaver to private PostgreSQL behind NAT. Map the Main and SSH tabs, test both connections and resolve local port conflicts.")
  },
  {
    slug: 'pgadmin-ssh', group: 'databases', label: "pgAdmin",
    title: t("Use the SSH Tunnel tab in pgAdmin 4 behind NAT"),
    description: t("Register a remote PostgreSQL server in pgAdmin 4 Desktop, choose an SSH identity file and check which database server answered.")
  },
  {
    slug: 'raspberry-pi-ssh', group: 'equipment', label: "Raspberry Pi",
    title: t("SSH into a Raspberry Pi from outside your home network"),
    description: t("Reach a Raspberry Pi behind CGNAT through another computer on its LAN. Check the Pi host key, username and board model after login.")
  },
  {
    slug: 'synology-sftp', group: 'equipment', label: "Synology NAS",
    title: t("Access files on a Synology NAS remotely with SFTP"),
    description: t("Download a report from a Synology NAS behind NAT using a restricted SFTP account. Keep DSM and Windows file sharing private.")
  },
  {
    slug: 'mqtt-ssh', group: 'equipment', label: "MQTT",
    title: t("Monitor a remote MQTT topic with Mosquitto over SSH"),
    description: t("Subscribe to one private MQTT topic from a laptop, ignore retained messages and check live telemetry without publishing the broker port.")
  },
  {
    slug: 'rtsp-camera', group: 'equipment', label: t("RTSP camera"),
    title: t("View a remote IP camera with RTSP over TCP in VLC"),
    description: t("Use interleaved RTSP for a private test camera behind NAT. Carry video and control on one TCP connection and diagnose a black screen.")
  },
  {
    slug: 'serial-console', group: 'equipment', label: t("Serial console"),
    title: t("Read a remote serial console over SSH on Linux"),
    description: t("Read a USB serial log from a Linux computer behind NAT. Identify the adapter by ID, match the baud rate and close picocom without sending input.")
  },
]

export const SERVICE_GUIDES: readonly ServiceGuide[] = guides.map(guide => ({
  ...guide, path: '/docs/guides/' + guide.slug
}))

export function serviceGuide(path: string) {
  return SERVICE_GUIDES.find(guide => guide.path === path)
}

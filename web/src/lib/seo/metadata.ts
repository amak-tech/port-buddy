import { t } from '../../i18n'
import { serviceGuide } from '../../config/serviceGuides'
import { docsPage } from '../../config/docs'
import { resources } from '../../config/resources'

type Metadata = { title: string, description: string }

const pages: Record<string, Metadata> = {
  '/': {
    title: t("Expose Localhost to the Internet — Free ngrok Alternative | Port Buddy"),
    description: t("Expose localhost over HTTPS with your own domain. Test webhooks and share apps with free HTTP or UDP tunneling, unmetered traffic and no credit card.")
  },
  '/agents': {
    title: t("Localhost Tunnels for AI Coding Agents | Port Buddy"),
    description: t("Give Codex, Claude Code or Cursor a public HTTPS URL for localhost. Install the Port Buddy skill, configure an API token and manage tunnels with JSON output.")
  },
  '/install': {
    title: t("Install Port Buddy - Windows, macOS, Linux, Docker | Port Buddy CLI"),
    description: t("Install Port Buddy CLI on your machine. Supports Homebrew (macOS), Scoop (Windows), Shell script (Linux), and Docker. Get started with secure localhost tunneling.")
  },
  '/docs/guides/minecraft-server': {
    title: t("Host Minecraft Without Port Forwarding | Java and Bedrock"),
    description: t("Connect friends to Minecraft behind CGNAT. Choose Java TCP or Bedrock UDP, find the public port and troubleshoot join errors with Port Buddy.")
  },
  '/docs/guides/hytale-server': {
    title: t("Host Hytale Without Port Forwarding | Free UDP Tunnel"),
    description: t("Share your Hytale server behind CGNAT using UDP port 5520. Get a public address with Port Buddy and troubleshoot QUIC connections.")
  },
  '/contacts': {
    title: t("Contact Us - Port Buddy"),
    description: t("Get in touch with Port Buddy support for help or abuse reports.")
  },
  '/terms': {
    title: t("Terms and Conditions - Port Buddy"),
    description: t("Read the terms and conditions for using Port Buddy services.")
  },
  '/privacy': {
    title: t("Privacy Policy - Port Buddy"),
    description: t("Learn about how Port Buddy collects, uses, and protects your personal data.")
  },
}

export function pageMetadata(path: string): Metadata | undefined {
  return pages[path] ?? docsPage(path) ?? serviceGuide(path) ?? Object.values(resources).find(entry => entry.path === path)
}

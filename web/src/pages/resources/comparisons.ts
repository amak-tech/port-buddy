import { t } from '../../i18n'
import { TCP_MIN_PRICE_LABEL, TCP_TOTAL_TUNNELS } from '../../config/plans'
import type { Article } from './ResourcePage'

export const comparisonsContent = {
  ngrok: {
    intro: t("If your webhook provider already knows your hostname, keep it. Port Buddy lets you point a subdomain you own at a free HTTP tunnel, including automatic HTTPS. For a project without a domain, start with a Port Buddy subdomain."),
    command: 'portbuddy 3000',
    table: {
      columns: [t("Free plan"), 'ngrok', 'Port Buddy'],
      rows: [
        [t("Your own hostname"), t("Pay-as-you-go or higher"), t("Included")],
        [t("Web address"), t("Assigned dev domain"), t("Static subdomain")],
        [t("Simultaneous use"), t("Up to 3 online endpoints"), t("1 HTTP or UDP tunnel")],
        [t("Data transfer"), t("Up to 1 GB"), t("Unmetered")],
        [t("Raw TCP"), t("Random address with card verification"), t("Paid, from {0}", TCP_MIN_PRICE_LABEL)]
      ]
    },
    sections: [
      {
        title: t("Move a development server"),
        text: t("Start the local app and open it in a browser first. If you normally run ngrok http 3000, keep the same port and run the command above in another terminal. Follow the first-run prompt to register or enter your existing Port Buddy token. Open the printed HTTPS address and check a route you recognize."),
        after: t("For a recurring demo, replace demo-shop with a subdomain already assigned to your account. Use that label on every launch. Stop the previous tunnel with Ctrl+C before starting the next one on Free."),
        code: 'portbuddy --domain=demo-shop 3000'
      },
      {
        title: t("Switch a webhook without losing deliveries"),
        text: t("Create a sandbox destination first. Copy the complete callback path, including any prefix such as /api/webhooks/stripe. Keep signature verification enabled and use the secret for that destination. Send a test event, match its ID in your application log and confirm a successful response in the provider dashboard."),
        after: t("When that works, update the original destination and retire the test one. If both destinations are active during a migration, deduplicate events by ID.")
      },
      {
        title: t("Decide on cost before switching"),
        text: t("For one branded HTTPS demo, you pay Port Buddy $0 and supply the domain yourself. For a database, replace ngrok tcp 5432 with the command below. Developer costs {0} and gives you {1} concurrent tunnels. Require encrypted, authenticated connections before you start the tunnel. Use its new host and port in your database client.", TCP_MIN_PRICE_LABEL, TCP_TOTAL_TUNNELS),
        code: 'portbuddy tcp 5432',
        after: t("ngrok Free can be a better fit for multiple simultaneous web previews within its usage allowance. If you rely on ngrok traffic policies or request replay, check those workflows separately before moving.")
      }
    ],
    sources: [[t("ngrok pricing"), 'https://ngrok.com/pricing']],
    related: [[t("Connect your domain"), '/use-cases/custom-domain'], [t("Test webhook delivery"), '/use-cases/webhook-testing'], [t("Self-host Port Buddy"), '/self-hosting']]
  },
  cloudflare: {
    intro: t("For a one-off browser preview without an account, a Cloudflare Quick Tunnel is a short path to a public URL. For recurring tests, consider a named Cloudflare Tunnel or a Port Buddy subdomain. The difference matters when a client saves the address."),
    table: {
      columns: [t("Workflow"), 'Cloudflare Tunnel', 'Port Buddy'],
      rows: [
        [t("Temporary demo"), t("Quick Tunnel, no account"), t("One free tunnel with an account")],
        [t("Stable hostname"), t("Configure a named tunnel with DNS"), t("Reserve a subdomain or attach your own")],
        [t("Published TCP app"), t("Client runs cloudflared access tcp"), t("Direct host and port from {0}", TCP_MIN_PRICE_LABEL)],
        [t("Access control"), t("Cloudflare Access policies"), t("Shared HTTP passcode")]
      ]
    },
    sections: [
      {
        title: t("Try the same app with both tools"),
        text: t("Start a local web server on port 8080. With cloudflared installed, run the first command and open the temporary trycloudflare.com URL. Stop the process, then run the second command with Port Buddy installed. Use the HTTPS URL printed by the CLI. Both workflows leave the local server running on your machine."),
        code: 'cloudflared tunnel --url http://localhost:8080\nportbuddy 8080',
        after: t("Quick Tunnels have a limit of 200 in-flight requests and do not support server-sent events. Those limits apply to the temporary product. Evaluate a named tunnel separately for a persistent deployment.")
      },
      {
        title: t("Choose by who needs access"),
        text: t("A team already managing DNS and identity policies in Cloudflare can keep those controls around a named tunnel. For a short client review, a Port Buddy HTTP passcode lets you share one secret. Anyone with it can open the preview. Use individual identity checks when you need per-person revocation or an audit trail.")
      },
      {
        title: t("Check the client before moving TCP"),
        text: t("For the published TCP application flow in Cloudflare, the remote user runs a local proxy. With a Port Buddy TCP tunnel, an ordinary client connects to a public host and port. That difference is useful for tools that cannot install an agent. It also puts authentication and encryption in the hands of the service you expose."),
        after: t("Test from a second network before handing out the address. Keep the old configuration until your browser or TCP client completes a real request.")
      }
    ],
    sources: [
      ['Cloudflare Access', 'https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/'],
      ['Cloudflare Quick Tunnels', 'https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/'],
      [t("Published application protocols"), 'https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/protocols/']
    ],
    related: [[t("Protect a demo"), '/docs/private-tunnels'], [t("TCP connection guide"), '/docs/tcp-tunnels']]
  },
  playit: {
    intro: t("Hosting a game behind carrier-grade NAT? Both playit.gg and Port Buddy run an agent on the server side. Friends connect using the public address. Start by checking the edition of the game, since even two versions of Minecraft need different protocols."),
    table: {
      columns: [t("Game"), t("playit.gg setup"), t("Port Buddy default")],
      rows: [
        ['Minecraft Java', t("Minecraft Java preset"), t("TCP 25565, from {0}", TCP_MIN_PRICE_LABEL)],
        ['Minecraft Bedrock', t("Minecraft Bedrock preset"), t("UDP 19132, free")],
        ['Hytale', t("Hytale setup"), t("UDP 5520, free")]
      ]
    },
    sections: [
      {
        title: t("Pick a setup that matches your group"),
        text: t("playit.gg lists game-specific setups and guides you through linking the host computer to an account. That is useful when you want a preset for a particular game. Check its current catalog for any Premium requirements. Port Buddy uses a protocol and a local port, so the same CLI also works for development servers and webhook tests."),
        after: t("The free Port Buddy allowance covers one active HTTP or UDP tunnel. A game with a separate voice server may need another tunnel. Count each required port before choosing a plan.")
      },
      {
        title: t("Try a Bedrock session"),
        text: t("Check the UDP port in your server configuration. With the game server running, start this command on the same machine. Use your configured port if you changed the default."),
        code: 'portbuddy udp 19132',
        after: t("On a client that supports adding servers, enter the returned hostname and public port separately. A Java client cannot join a standard Bedrock server. Check versions before diagnosing a network problem.")
      },
      {
        title: t("Compare real sessions"),
        text: t("Invite one player on another network and try the same world with each service at a similar time of day. Compare join time, movement delays and disconnects. Keep the server location and mod list constant. A successful browser request cannot validate a UDP game connection."),
        after: t("Enable the game’s own allowlist where available. Stop the tunnel when the session ends. If you switch services, give players the new address and remove the old route.")
      }
    ],
    sources: [[t("playit.gg game catalog and setup"), 'https://playit.gg/']],
    related: [[t("Minecraft guide"), '/docs/guides/minecraft-server'], [t("Hytale guide"), '/docs/guides/hytale-server'], [t("UDP ports"), '/docs/udp-tunnels']]
  }
} satisfies Record<string, Article>

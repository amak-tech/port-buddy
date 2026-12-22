import { TCP_MIN_PRICE_LABEL, TCP_TOTAL_TUNNELS } from '../../config/plans'
import type { Article } from './ResourcePage'

export const comparisonsContent = {
  ngrok: {
    intro: 'If your webhook provider already knows your hostname, keep it. Port Buddy lets you point a subdomain you own at a free HTTP tunnel, including automatic HTTPS. For a project without a domain, start with a Port Buddy subdomain.',
    command: 'portbuddy 3000',
    table: {
      columns: ['Free plan', 'ngrok', 'Port Buddy'],
      rows: [
        ['Your own hostname', 'Pay-as-you-go or higher', 'Included'],
        ['Web address', 'Assigned dev domain', 'Static subdomain'],
        ['Simultaneous use', 'Up to 3 online endpoints', '1 HTTP or UDP tunnel'],
        ['Data transfer', 'Up to 1 GB', 'Unmetered'],
        ['Raw TCP', 'Random address with card verification', `Paid, from ${TCP_MIN_PRICE_LABEL}`]
      ]
    },
    sections: [
      {
        title: 'Move a development server',
        text: 'Start the local app and open it in a browser first. If you normally run ngrok http 3000, keep the same port and run the command above in another terminal. Follow the first-run prompt to register or enter your existing Port Buddy token. Open the printed HTTPS address and check a route you recognize.',
        after: 'For a recurring demo, replace demo-shop with a subdomain already assigned to your account. Use that label on every launch. Stop the previous tunnel with Ctrl+C before starting the next one on Free.',
        code: 'portbuddy --domain=demo-shop 3000'
      },
      {
        title: 'Switch a webhook without losing deliveries',
        text: 'Create a sandbox destination first. Copy the complete callback path, including any prefix such as /api/webhooks/stripe. Keep signature verification enabled and use the secret for that destination. Send a test event, match its ID in your application log and confirm a successful response in the provider dashboard.',
        after: 'When that works, update the original destination and retire the test one. If both destinations are active during a migration, deduplicate events by ID.'
      },
      {
        title: 'Decide on cost before switching',
        text: `For one branded HTTPS demo, you pay Port Buddy $0 and supply the domain yourself. For a database, replace ngrok tcp 5432 with the command below. Developer costs ${TCP_MIN_PRICE_LABEL} and gives you ${TCP_TOTAL_TUNNELS} concurrent tunnels. Require encrypted, authenticated connections before you start the tunnel. Use its new host and port in your database client.`,
        code: 'portbuddy tcp 5432',
        after: 'ngrok Free can be a better fit for multiple simultaneous web previews within its usage allowance. If you rely on ngrok traffic policies or request replay, check those workflows separately before moving.'
      }
    ],
    sources: [['ngrok pricing', 'https://ngrok.com/pricing']],
    related: [['Connect your domain', '/use-cases/custom-domain'], ['Test webhook delivery', '/use-cases/webhook-testing'], ['Self-host Port Buddy', '/self-hosting']]
  },
  cloudflare: {
    intro: 'For a one-off browser preview without an account, a Cloudflare Quick Tunnel is a short path to a public URL. For recurring tests, consider a named Cloudflare Tunnel or a Port Buddy subdomain. The difference matters when a client saves the address.',
    table: {
      columns: ['Workflow', 'Cloudflare Tunnel', 'Port Buddy'],
      rows: [
        ['Temporary demo', 'Quick Tunnel, no account', 'One free tunnel with an account'],
        ['Stable hostname', 'Configure a named tunnel with DNS', 'Reserve a subdomain or attach your own'],
        ['Published TCP app', 'Client runs cloudflared access tcp', `Direct host and port from ${TCP_MIN_PRICE_LABEL}`],
        ['Access control', 'Cloudflare Access policies', 'Shared HTTP passcode']
      ]
    },
    sections: [
      {
        title: 'Try the same app with both tools',
        text: 'Start a local web server on port 8080. With cloudflared installed, run the first command and open the temporary trycloudflare.com URL. Stop the process, then run the second command with Port Buddy installed. Use the HTTPS URL printed by the CLI. Both workflows leave the local server running on your machine.',
        code: 'cloudflared tunnel --url http://localhost:8080\nportbuddy 8080',
        after: 'Quick Tunnels have a limit of 200 in-flight requests and do not support server-sent events. Those limits apply to the temporary product. Evaluate a named tunnel separately for a persistent deployment.'
      },
      {
        title: 'Choose by who needs access',
        text: 'A team already managing DNS and identity policies in Cloudflare can keep those controls around a named tunnel. For a short client review, a Port Buddy HTTP passcode lets you share one secret. Anyone with it can open the preview. Use individual identity checks when you need per-person revocation or an audit trail.'
      },
      {
        title: 'Check the client before moving TCP',
        text: 'For the published TCP application flow in Cloudflare, the remote user runs a local proxy. With a Port Buddy TCP tunnel, an ordinary client connects to a public host and port. That difference is useful for tools that cannot install an agent. It also puts authentication and encryption in the hands of the service you expose.',
        after: 'Test from a second network before handing out the address. Keep the old configuration until your browser or TCP client completes a real request.'
      }
    ],
    sources: [
      ['Cloudflare Access', 'https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/'],
      ['Cloudflare Quick Tunnels', 'https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/'],
      ['Published application protocols', 'https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/protocols/']
    ],
    related: [['Protect a demo', '/docs/private-tunnels'], ['TCP connection guide', '/docs/tcp-tunnels']]
  },
  playit: {
    intro: 'Hosting a game behind carrier-grade NAT? Both playit.gg and Port Buddy run an agent on the server side. Friends connect using the public address. Start by checking the edition of the game, since even two versions of Minecraft need different protocols.',
    table: {
      columns: ['Game', 'playit.gg setup', 'Port Buddy default'],
      rows: [
        ['Minecraft Java', 'Minecraft Java preset', `TCP 25565, from ${TCP_MIN_PRICE_LABEL}`],
        ['Minecraft Bedrock', 'Minecraft Bedrock preset', 'UDP 19132, free'],
        ['Hytale', 'Hytale setup', 'UDP 5520, free']
      ]
    },
    sections: [
      {
        title: 'Pick a setup that matches your group',
        text: 'playit.gg lists game-specific setups and guides you through linking the host computer to an account. That is useful when you want a preset for a particular game. Check its current catalog for any Premium requirements. Port Buddy uses a protocol and a local port, so the same CLI also works for development servers and webhook tests.',
        after: 'The free Port Buddy allowance covers one active HTTP or UDP tunnel. A game with a separate voice server may need another tunnel. Count each required port before choosing a plan.'
      },
      {
        title: 'Try a Bedrock session',
        text: 'Check the UDP port in your server configuration. With the game server running, start this command on the same machine. Use your configured port if you changed the default.',
        code: 'portbuddy udp 19132',
        after: 'On a client that supports adding servers, enter the returned hostname and public port separately. A Java client cannot join a standard Bedrock server. Check versions before diagnosing a network problem.'
      },
      {
        title: 'Compare real sessions',
        text: 'Invite one player on another network and try the same world with each service at a similar time of day. Compare join time, movement delays and disconnects. Keep the server location and mod list constant. A successful browser request cannot validate a UDP game connection.',
        after: 'Enable the game’s own allowlist where available. Stop the tunnel when the session ends. If you switch services, give players the new address and remove the old route.'
      }
    ],
    sources: [['playit.gg game catalog and setup', 'https://playit.gg/']],
    related: [['Minecraft guide', '/docs/guides/minecraft-server'], ['Hytale guide', '/docs/guides/hytale-server'], ['UDP ports', '/docs/udp-tunnels']]
  }
} satisfies Record<string, Article>

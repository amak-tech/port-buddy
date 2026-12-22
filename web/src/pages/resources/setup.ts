import { OFFERS, EXTRA_TUNNEL_BLOCK, EXTRA_TUNNEL_PRICE, priceLabel } from '../../config/plans'
import { GITHUB_URL } from '../../config/site'
import type { Article } from './ResourcePage'

const [free, developer, team] = OFFERS
const blockPrice = EXTRA_TUNNEL_BLOCK * EXTRA_TUNNEL_PRICE

export const setupContent = {
  pricing: {
    intro: 'Pay for the tunnels you run at the same time. Every plan includes unmetered transfer, static subdomains, automatic HTTPS and support for domains you own. Start with one HTTP or UDP tunnel without a credit card.',
    sections: [
      {
        title: 'What counts as a tunnel?',
        text: 'One local web app can receive many requests over a single HTTP tunnel. A browser preview and a webhook path served by that same app share its tunnel. Two local services on different ports need two tunnels if both must stay online. You can stop one and reuse its slot for another project.',
        after: 'Custom hostnames do not add concurrent slots. You supply the registered domain and configure DNS. Port Buddy issues and renews the certificate for the connected hostname.'
      },
      {
        title: 'How do I enable TCP?',
        text: `The dashboard calls the ${priceLabel(free)} base plan Pro. Developer combines Pro with ${EXTRA_TUNNEL_BLOCK} purchased slots, giving you ${developer.tunnels} concurrent tunnels and TCP access for ${priceLabel(developer)}/month. Choose Enable TCP above, sign in and review the proposed total before confirming. Team includes TCP from the start.`,
        after: 'For example, Minecraft Bedrock uses a single UDP port by default and fits Free. Minecraft Java uses TCP. You can run a Java server and a separate web preview together on Developer.'
      },
      {
        title: 'What happens when I need more capacity?',
        text: `Additional slots come in blocks of ${EXTRA_TUNNEL_BLOCK}, each block costing $${blockPrice} per month. If you need two HTTP tunnels, the smallest paid configuration gives you ${developer.tunnels} slots. For seven simultaneous services, Pro with two blocks costs $${2 * blockPrice}/month and includes ${free.tunnels + 2 * EXTRA_TUNNEL_BLOCK} slots.`,
        after: `At ${priceLabel(team)}/month, Team includes ${team.tunnels} slots, member management and priority support. Choose it when several people need to share the account. Review your active tunnels before reducing capacity, since excess tunnels can close.`
      }
    ],
    related: [['Install the CLI', '/install'], ['Manage billing', '/app/billing'], ['Ask about a larger deployment', '/contacts']]
  },
  domain: {
    intro: 'Give a client one preview link for the life of a project. In this walkthrough, preview.example.com points to a web app on port 3000. You need access to DNS for a domain you already own. Connecting the hostname and issuing its certificate are included on Free.',
    sections: [
      {
        title: '1. Start with a working Port Buddy address',
        text: 'Run the command below while your app is listening. Open the printed HTTPS URL and check a page you recognize. Save the hostname, for example otter-4821.portbuddy.dev. This is the target for your DNS record. Leave the tunnel running while you verify the custom address.',
        code: 'portbuddy 3000'
      },
      {
        title: '2. Connect a new hostname',
        text: 'In the Domains dashboard, find that Port Buddy subdomain and choose Custom Domain. Enter a hostname you control. Use a new subdomain so you can test without changing an existing website. At your DNS provider, create a CNAME using your actual target.',
        code: 'preview    CNAME    otter-4821.portbuddy.dev.',
        after: 'Most DNS editors append the zone name to the label. Enter only preview in that case. The target is a hostname without https://, a path or a port. Choose DNS-only mode if the provider offers proxying.'
      },
      {
        title: '3. Verify DNS and HTTPS',
        text: 'Check the public answer. Once the hostname points at your assigned subdomain, select Verify CNAME & Issue SSL in the dashboard. Wait until the certificate is active before sharing the link.',
        code: 'dig +short CNAME preview.example.com\ncurl -I https://preview.example.com',
        after: 'If the DNS answer is empty, check the record name, proxy setting and DNS cache lifetime. If the certificate is active but the app rejects the host, add the exact preview hostname to its allowed hosts.'
      },
      {
        title: '4. Restart without changing the link',
        text: 'Use the Port Buddy label already bound to your account in the next command. The custom hostname stays attached to that label. Closing the CLI stops forwarding even though the DNS record remains.',
        code: 'portbuddy --domain=otter-4821 3000',
        after: 'For a private review, set a domain passcode before sending the link. When retiring a preview, remove its DNS record before releasing the underlying subdomain.'
      }
    ],
    related: [['Open Domains', '/app/domains'], ['DNS reference', '/docs/custom-domains'], ['Protect a preview', '/docs/private-tunnels']]
  },
  mobile: {
    intro: 'On your phone, localhost points to the phone itself. Use an HTTPS tunnel from your computer to test the same build on iOS and Android, even when the phone is using cellular data or a different Wi-Fi network.',
    sections: [
      {
        title: '1. Check the app on the computer',
        text: 'Open the development server in your desktop browser and note its port. A Vite project often uses 5173. Use the actual port shown in your terminal. Keep the server on the loopback interface when the CLI runs on the same machine. A public tunnel makes the app reachable beyond your local network, so use test data.',
        code: 'curl -I http://localhost:5173'
      },
      {
        title: '2. Open a protected preview',
        text: 'For a private test, set a domain passcode in the dashboard before sharing. Alternatively, use a temporary tunnel passcode from a private terminal. Replace the example value with a unique secret. Command arguments may appear in shell history or process listings.',
        code: 'portbuddy --passcode REPLACE_WITH_A_UNIQUE_VALUE 5173',
        after: 'Open the printed HTTPS link on the phone, enter the passcode and visit a page several levels deep. Reload that page to catch routing problems that a desktop navigation might hide.'
      },
      {
        title: '3. Fix the page that loads without data',
        text: 'Look for a hard-coded localhost API origin in the browser code. On the phone that points back to the device. A plain HTTP API can also be blocked as mixed content. Proxy the API through the development server and call a relative URL from the browser.',
        code: "const response = await fetch('/api/products')",
        after: 'This keeps the frontend and API on the same HTTPS origin and can fit in one tunnel. If the development server rejects the public hostname, allow only the hostname you are using.'
      },
      {
        title: '4. Repeat over cellular',
        text: 'Turn off Wi-Fi and repeat the same navigation. Check image loading, form submission, sign-in redirects and touch targets. If only live reload fails, inspect the WebSocket URL for a local hostname or an insecure ws scheme. Stop the CLI with Ctrl+C when the review is complete.'
      }
    ],
    related: [['Protect an HTTP tunnel', '/docs/private-tunnels'], ['HTTP and WebSockets', '/docs/http-tunnels']]
  },
  hosting: {
    intro: 'Port Buddy publishes its CLI, dashboard and tunnel services under Apache 2.0. Self-hosting puts DNS, certificates, upgrades and abuse handling in your hands. This deployment checklist describes the repository layout and the configuration needed to run a separate instance.',
    sections: [
      {
        title: '1. Choose a deployment model',
        text: 'Clone the repository and review docker-compose.yml. The supplied Compose file uses prebuilt images from Yandex Cloud and host networking for several services. Check registry access and networking support first. A local source change only reaches your deployment after you build the affected images and point Compose at those tags.',
        code: `git clone ${GITHUB_URL}.git
cd port-buddy
docker compose config --services`,
        after: 'For a source build, use JDK 25, the Maven wrapper and the web module’s Node dependencies. Review Dockerfile-web and the service Dockerfiles before packaging. Pin the image versions you deploy.'
      },
      {
        title: '2. Plan DNS and network boundaries',
        text: 'Choose a dedicated domain for the instance. Point the base hostname and wildcard subdomains to the gateway. The production gateway serves HTTP on 80 and HTTPS on 443. Check certificate provisioning for the gateway and tunnel hostnames. Raw TCP and UDP use the network proxy host and its configured public port range.',
        after: 'Keep PostgreSQL, Eureka and internal service ports private. Review host networking and the database port published by Compose before starting the stack. Back up the database, signing keys and certificate storage.'
      },
      {
        title: '3. Configure and start services',
        text: 'Review the environment settings for PostgreSQL, Eureka discovery, APP_DOMAIN, JWT keys, SMTP, OAuth, Stripe and the public network proxy. Match Compose variables against the service configuration, including STRIPE_PRICE_EXTRA_TUNNEL. Supply your own secrets outside version control. Review the prod profile of every service for hosted defaults. Validate the resolved Compose configuration without printing secret values.',
        code: 'docker compose config --quiet',
        after: 'Start PostgreSQL and Eureka first. Check database migrations, service registration and the SSL service. Confirm the web container published the matching dist files before directing users to the gateway.'
      },
      {
        title: '4. Point the CLI at your deployment',
        text: 'The default CLI reads serverUrl from the bundled cli/src/main/resources/application.yml. In a dedicated checkout, set that value to your gateway origin, for example https://tunnel.example.org. Build the client again. Check PORT_BUDDY_ENV because it selects a different bundled configuration when set.',
        code: './mvnw -pl cli -am clean package',
        after: 'Test with the resulting CLI in a separate OS account so the saved token in ~/.port-buddy/token belongs to your own deployment. Register there and open a tunnel to a disposable local page. Verify the returned hostname, certificate and response from another network before using real traffic.'
      }
    ],
    sources: [['Compose configuration', GITHUB_URL + '/blob/master/docker-compose.yml'], ['CLI configuration', GITHUB_URL + '/blob/master/cli/src/main/resources/application.yml']],
    related: [['Run the CLI as a service', '/docs/run-as-a-service'], ['CLI reference', '/docs/cli-reference'], ['Hosted plans', '/pricing']]
  }
} satisfies Record<string, Article>

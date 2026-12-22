import { t } from '../../i18n'
import { OFFERS, EXTRA_TUNNEL_BLOCK, EXTRA_TUNNEL_PRICE, priceLabel } from '../../config/plans'
import { GITHUB_URL } from '../../config/site'
import type { Article } from './ResourcePage'

const [free, developer, team] = OFFERS
const blockPrice = EXTRA_TUNNEL_BLOCK * EXTRA_TUNNEL_PRICE

export const setupContent = {
  pricing: {
    intro: t("Pay for the tunnels you run at the same time. Every plan includes unmetered transfer, static subdomains, automatic HTTPS and support for domains you own. Start with one HTTP or UDP tunnel without a credit card."),
    sections: [
      {
        title: t("What counts as a tunnel?"),
        text: t("One local web app can receive many requests over a single HTTP tunnel. A browser preview and a webhook path served by that same app share its tunnel. Two local services on different ports need two tunnels if both must stay online. You can stop one and reuse its slot for another project."),
        after: t("Custom hostnames do not add concurrent slots. You supply the registered domain and configure DNS. Port Buddy issues and renews the certificate for the connected hostname.")
      },
      {
        title: t("How do I enable TCP?"),
        text: t("The dashboard calls the {0} base plan Pro. Developer combines Pro with {1} purchased slots, giving you {2} concurrent tunnels and TCP access for {3}/month. Choose Enable TCP above, sign in and review the proposed total before confirming. Team includes TCP from the start.", priceLabel(free), EXTRA_TUNNEL_BLOCK, developer.tunnels, priceLabel(developer)),
        after: t("For example, Minecraft Bedrock uses a single UDP port by default and fits Free. Minecraft Java uses TCP. You can run a Java server and a separate web preview together on Developer.")
      },
      {
        title: t("What happens when I need more capacity?"),
        text: t("Additional slots come in blocks of {0}, each block costing ${1} per month. If you need two HTTP tunnels, the smallest paid configuration gives you {2} slots. For seven simultaneous services, Pro with two blocks costs ${3}/month and includes {4} slots.", EXTRA_TUNNEL_BLOCK, blockPrice, developer.tunnels, 2 * blockPrice, free.tunnels + 2 * EXTRA_TUNNEL_BLOCK),
        after: t("At {0}/month, Team includes {1} slots, member management and priority support. Choose it when several people need to share the account. Review your active tunnels before reducing capacity, since excess tunnels can close.", priceLabel(team), team.tunnels)
      }
    ],
    related: [[t("Install the CLI"), '/install'], [t("Manage billing"), '/app/billing'], [t("Ask about a larger deployment"), '/contacts']]
  },
  domain: {
    intro: t("Give a client one preview link for the life of a project. In this walkthrough, preview.example.com points to a web app on port 3000. You need access to DNS for a domain you already own. Connecting the hostname and issuing its certificate are included on Free."),
    sections: [
      {
        title: t("1. Start with a working Port Buddy address"),
        text: t("Run the command below while your app is listening. Open the printed HTTPS URL and check a page you recognize. Save the hostname, for example otter-4821.portbuddy.dev. This is the target for your DNS record. Leave the tunnel running while you verify the custom address."),
        code: 'portbuddy 3000'
      },
      {
        title: t("2. Connect a new hostname"),
        text: t("In the Domains dashboard, find that Port Buddy subdomain and choose Custom Domain. Enter a hostname you control. Use a new subdomain so you can test without changing an existing website. At your DNS provider, create a CNAME using your actual target."),
        code: 'preview    CNAME    otter-4821.portbuddy.dev.',
        after: t("Most DNS editors append the zone name to the label. Enter only preview in that case. The target is a hostname without https://, a path or a port. Choose DNS-only mode if the provider offers proxying.")
      },
      {
        title: t("3. Verify DNS and HTTPS"),
        text: t("Check the public answer. Once the hostname points at your assigned subdomain, select Verify CNAME & Issue SSL in the dashboard. Wait until the certificate is active before sharing the link."),
        code: 'dig +short CNAME preview.example.com\ncurl -I https://preview.example.com',
        after: t("If the DNS answer is empty, check the record name, proxy setting and DNS cache lifetime. If the certificate is active but the app rejects the host, add the exact preview hostname to its allowed hosts.")
      },
      {
        title: t("4. Restart without changing the link"),
        text: t("Use the Port Buddy label already bound to your account in the next command. The custom hostname stays attached to that label. Closing the CLI stops forwarding even though the DNS record remains."),
        code: 'portbuddy --domain=otter-4821 3000',
        after: t("For a private review, set a domain passcode before sending the link. When retiring a preview, remove its DNS record before releasing the underlying subdomain.")
      }
    ],
    related: [[t("Open Domains"), '/app/domains'], [t("DNS reference"), '/docs/custom-domains'], [t("Protect a preview"), '/docs/private-tunnels']]
  },
  mobile: {
    intro: t("On your phone, localhost points to the phone itself. Use an HTTPS tunnel from your computer to test the same build on iOS and Android, even when the phone is using cellular data or a different Wi-Fi network."),
    sections: [
      {
        title: t("1. Check the app on the computer"),
        text: t("Open the development server in your desktop browser and note its port. A Vite project often uses 5173. Use the actual port shown in your terminal. Keep the server on the loopback interface when the CLI runs on the same machine. A public tunnel makes the app reachable beyond your local network, so use test data."),
        code: 'curl -I http://localhost:5173'
      },
      {
        title: t("2. Open a protected preview"),
        text: t("For a private test, set a domain passcode in the dashboard before sharing. Alternatively, use a temporary tunnel passcode from a private terminal. Replace the example value with a unique secret. Command arguments may appear in shell history or process listings."),
        code: 'portbuddy --passcode REPLACE_WITH_A_UNIQUE_VALUE 5173',
        after: t("Open the printed HTTPS link on the phone, enter the passcode and visit a page several levels deep. Reload that page to catch routing problems that a desktop navigation might hide.")
      },
      {
        title: t("3. Fix the page that loads without data"),
        text: t("Look for a hard-coded localhost API origin in the browser code. On the phone that points back to the device. A plain HTTP API can also be blocked as mixed content. Proxy the API through the development server and call a relative URL from the browser."),
        code: "const response = await fetch('/api/products')",
        after: t("This keeps the frontend and API on the same HTTPS origin and can fit in one tunnel. If the development server rejects the public hostname, allow only the hostname you are using.")
      },
      {
        title: t("4. Repeat over cellular"),
        text: t("Turn off Wi-Fi and repeat the same navigation. Check image loading, form submission, sign-in redirects and touch targets. If only live reload fails, inspect the WebSocket URL for a local hostname or an insecure ws scheme. Stop the CLI with Ctrl+C when the review is complete.")
      }
    ],
    related: [[t("Protect an HTTP tunnel"), '/docs/private-tunnels'], [t("HTTP and WebSockets"), '/docs/http-tunnels']]
  },
  hosting: {
    intro: t("Port Buddy publishes its CLI, dashboard and tunnel services under Apache 2.0. Self-hosting puts DNS, certificates, upgrades and abuse handling in your hands. This deployment checklist describes the repository layout and the configuration needed to run a separate instance."),
    sections: [
      {
        title: t("1. Choose a deployment model"),
        text: t("Clone the repository and review docker-compose.yml. The supplied Compose file uses prebuilt images from Yandex Cloud and host networking for several services. Check registry access and networking support first. A local source change only reaches your deployment after you build the affected images and point Compose at those tags."),
        code: `git clone ${GITHUB_URL}.git
cd port-buddy
docker compose config --services`,
        after: t("For a source build, use JDK 25, the Maven wrapper and the web module’s Node dependencies. Review Dockerfile-web and the service Dockerfiles before packaging. Pin the image versions you deploy.")
      },
      {
        title: t("2. Plan DNS and network boundaries"),
        text: t("Choose a dedicated domain for the instance. Point the base hostname and wildcard subdomains to the gateway. The production gateway serves HTTP on 80 and HTTPS on 443. Check certificate provisioning for the gateway and tunnel hostnames. Raw TCP and UDP use the network proxy host and its configured public port range."),
        after: t("Keep PostgreSQL, Eureka and internal service ports private. Review host networking and the database port published by Compose before starting the stack. Back up the database, signing keys and certificate storage.")
      },
      {
        title: t("3. Configure and start services"),
        text: t("Review the environment settings for PostgreSQL, Eureka discovery, APP_DOMAIN, JWT keys, SMTP, OAuth, Stripe and the public network proxy. Match Compose variables against the service configuration, including STRIPE_PRICE_EXTRA_TUNNEL. Supply your own secrets outside version control. Review the prod profile of every service for hosted defaults. Validate the resolved Compose configuration without printing secret values."),
        code: 'docker compose config --quiet',
        after: t("Start PostgreSQL and Eureka first. Check database migrations, service registration and the SSL service. Confirm the web container published the matching dist files before directing users to the gateway.")
      },
      {
        title: t("4. Point the CLI at your deployment"),
        text: t("The default CLI reads serverUrl from the bundled cli/src/main/resources/application.yml. In a dedicated checkout, set that value to your gateway origin, for example https://tunnel.example.org. Build the client again. Check PORT_BUDDY_ENV because it selects a different bundled configuration when set."),
        code: './mvnw -pl cli -am clean package',
        after: t("Test with the resulting CLI in a separate OS account so the saved token in ~/.port-buddy/token belongs to your own deployment. Register there and open a tunnel to a disposable local page. Verify the returned hostname, certificate and response from another network before using real traffic.")
      }
    ],
    sources: [[t("Compose configuration"), GITHUB_URL + '/blob/master/docker-compose.yml'], [t("CLI configuration"), GITHUB_URL + '/blob/master/cli/src/main/resources/application.yml']],
    related: [[t("Run the CLI as a service"), '/docs/run-as-a-service'], [t("CLI reference"), '/docs/cli-reference'], [t("Hosted plans"), '/pricing']]
  }
} satisfies Record<string, Article>

/*
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 */

import { t } from '../../../i18n'
import GuideArticle, { type GuideDef } from './GuideArticle'

const guide: GuideDef = {
  path: '/docs/guides/hytale-server',
  title: t("Host a Hytale server without port forwarding"),
  intro: t("Share a running Hytale server over UDP, including from behind CGNAT. A single UDP tunnel fits the free plan. Your friends join with their game clients and the address you send them."),
  prerequisites: [
    t("A running Hytale Server on your local machine."),
    t("Port Buddy CLI installed and authenticated on the computer running the server."),
    t("A compatible game client and a second network for testing.")
  ],
  sections: [
    {
      name: t("Expose your Hytale server"),
      intro: t("Hytale servers use UDP port **5520** by default."),
      steps: [
        {
          name: t("Start your Hytale Server"),
          text: t("Start the dedicated server and complete server authentication. Wait for the startup log to show that it is listening. Check the bind address and port. If you changed the port, use that number in the command below.")
        },
        {
          name: t("Expose the port"),
          text: t("Open a second terminal and run this command. Hytale uses QUIC over UDP. A TCP tunnel on the same port cannot carry this traffic."),
          command: 'portbuddy udp 5520',
          resultText: t("Note the public hostname and port in the output. Your address will differ from this example."),
          resultOutput: 'udp localhost:5520 exposed to: net-proxy-2.portbuddy.dev:54321'
        },
        {
          name: t("Connect"),
          text: t("Share the address (e.g., `net-proxy-2.portbuddy.dev:54321`) with your friends. They can use this address to connect to your server from the game client.")
        }
      ]
    },
    {
      name: t("Troubleshooting a remote join"),
      steps: [
        {
          name: t("Isolate the local server"),
          text: t("Try joining locally first. If that fails, check the server logs, version and authentication. If the server runs in a container, make sure its UDP port is available to the machine running the CLI. Publishing only a TCP port is a common cause of timeouts.")
        },
        {
          name: t("Check the public route"),
          text: t("Ask a friend to join from another network. Check that they copied the assigned public port, such as `54321`, instead of the local default. Use an actual game connection for this test. A web browser cannot check a QUIC game session.")
        },
        {
          name: t("Keep the session available"),
          text: t("Keep the tunnel and game server running together. Prevent the host from sleeping during a session. After restarting, check the address in the terminal before inviting players again. Stop the tunnel when you finish playing.")
        }
      ]
    }
  ]
}

export default function HytaleGuide() {
  return <GuideArticle guide={guide} />
}

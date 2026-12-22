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

import { TCP_MIN_PRICE_LABEL } from '../../../config/plans'
import GuideArticle, { type GuideDef } from './GuideArticle'

const guide: GuideDef = {
  path: '/docs/guides/minecraft-server',
  title: 'Host Minecraft without port forwarding',
  intro: 'Learn how to expose your local Minecraft server to the internet using Port Buddy, allowing your '
    + 'friends to join without port forwarding or configuring your router. '
    + `Bedrock uses UDP and fits the free plan. Java uses TCP, starting at ${TCP_MIN_PRICE_LABEL}.`,
  prerequisites: [
    'A running Minecraft Server (Java or Bedrock Edition) on your local machine.',
    'Port Buddy CLI installed and authenticated on the server computer.',
    'A matching game client for testing. Choose the section for your edition and skip the other one.'
  ],
  sections: [
    {
      name: 'Java Edition',
      intro: 'Minecraft Java Edition uses TCP port **25565** by default.',
      steps: [
        {
          name: 'Start your Minecraft Server',
          text: 'Open server.properties and check `server-port`. Join from a Java client on the same computer first. If you changed the default, use the configured port in the next command.'
        },
        {
          name: 'Expose the port',
          text: 'Run the following command in your terminal:',
          command: 'portbuddy tcp 25565',
          resultText: 'You will see output similar to this:',
          resultOutput: 'tcp localhost:25565 exposed to: net-proxy-1.portbuddy.dev:42123'
        },
        {
          name: 'Connect',
          text: 'Share the address (e.g., `net-proxy-1.portbuddy.dev:42123`) with your friends. They can '
            + 'enter this address in the Multiplayer menu under "Direct Connection" or "Add Server".'
        }
      ]
    },
    {
      name: 'Bedrock Edition',
      intro: 'Minecraft Bedrock Edition uses UDP port **19132** by default.',
      steps: [
        {
          name: 'Start your Bedrock Server',
          text: 'Start the dedicated Bedrock server. Check its configured IPv4 port and join locally before testing the public address. Use a client that supports adding external servers.'
        },
        {
          name: 'Expose the port',
          text: 'Run the following command:',
          command: 'portbuddy udp 19132'
        },
        {
          name: 'Connect',
          text: 'In Add Server, enter the hostname and public port in separate fields. For an address like `net-proxy-1.portbuddy.dev:42123`, the port to give players is `42123`. The local port stays at 19132.'
        }
      ]
    },
    {
      name: 'Verify the connection',
      steps: [
        {
          name: 'Test from another network',
          text: 'Have a friend join while you watch the server console. Keep both the CLI and game process running. Behind CGNAT, give friends the public relay address printed by Port Buddy. Your router address will not reach the tunnel.'
        },
        {
          name: 'If the client times out',
          text: 'Check the edition, protocol and public port in that order. If the server logs a join attempt but rejects it, check client versions, mods and the player allowlist. A voice chat plugin may require a separate UDP port and another tunnel slot.'
        }
      ]
    }
  ]
}

export default function MinecraftGuide() {
  return <GuideArticle guide={guide} />
}

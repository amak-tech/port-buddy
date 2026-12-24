import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DOCS_GUIDES, DOCS_PAGES } from '../src/config/docs'
import { OFFERS, PRICE_CURRENCY } from '../src/config/plans'

// The GitHub skill works on its own. The hosted version includes the current offers.
export const documentation = [
  ...DOCS_PAGES.map(page => ({ path: page.path, label: page.heading, summary: page.summary })),
  ...DOCS_GUIDES
]

export function agentAssets(origin: string, articles: Map<string, string>) {
  const name = 'portbuddy-tunnel'
  const skillPath = '/skills/' + name + '/SKILL.md'
  const source = readFileSync(resolve(process.cwd(), '..', 'skills', name, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n')
  const description = source.match(/^description: (.+)$/m)?.[1]
  if (!description || !source.startsWith('---\nname: ' + name + '\n')) throw Error('Invalid skill metadata')
  const pricing = OFFERS.map(offer =>
    `- ${offer.name} — ${PRICE_CURRENCY} ${offer.priceMonthly}/month, ${offer.tunnels} concurrent ${offer.tunnels === 1 ? 'tunnel' : 'tunnels'}. ${offer.features.join('. ')}.`
  ).join('\n')
  const skill = source + '\n## Monthly plans\n\n' + pricing + '\n'
  const guide = skill.slice(skill.indexOf('\n---\n') + 5).trimStart()
  const catalog = {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [{
      name, description, type: 'skill-md', url: origin + skillPath,
      digest: 'sha256:' + createHash('sha256').update(skill).digest('hex')
    }]
  }
  const index = `# Port Buddy

> Get a public HTTPS URL for localhost, test webhooks or forward TCP and UDP ports from a local CLI. An account is required. Free HTTP or UDP needs no credit card.

## Start here

- [AI agents](${origin}/agents): CLI setup, JSON events, examples and troubleshooting
- [Agent instructions](${origin}/agents.md): concise workflow
- [Port Buddy skill](${origin}${skillPath}): install with npx skills add portbuddy.dev
- [Installation](${origin}/install): macOS, Linux, Windows and Docker
- [Pricing and limits](${origin}/pricing): Free, Developer and Team
- [Create or revoke a token](${origin}/app/tokens): sign-in required
- [Full documentation](${origin}/llms-full.txt): English reference and guides

## Documentation

${documentation.map(page => `- [${page.label}](${origin}${page.path}): ${page.summary}`).join('\n')}
`
  const chapters = documentation.map(({ path, summary }) =>
    `\n\nSource: ${origin}${path}\n\n${articles.get(path) || summary}`
  )
  return new Map([
    [skillPath, skill],
    ['/.well-known/agent-skills/index.json', JSON.stringify(catalog) + '\n'],
    ['/agents.md', guide],
    ['/llms.txt', index],
    ['/llms-full.txt', guide + chapters.join('') + '\n']
  ])
}

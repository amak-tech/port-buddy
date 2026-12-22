import type { Language } from '../../../i18n'
import type { ServiceGuide } from '../../../config/serviceGuides'
import type { GuideStep } from './GuideArticle'

type Instructions = {
  intro: string
  prerequisite: string
  prepare: GuideStep
  configure: GuideStep
  test: GuideStep
  troubleshoot: GuideStep
}

// Both translations share the same runnable examples and official reference.
export type ServiceContent = Record<Language, Instructions> & {
  port: number
  endpoint: string
  source: string
  example: string
  setupExample?: string
}

const loaded = new Map<string, ServiceContent>()

export function cachedGuide(guide: ServiceGuide) {
  return loaded.get(guide.slug)
}

// Vite builds one chunk per guide. Slugs always come from the public manifest.
export async function loadGuide(guide: ServiceGuide): Promise<ServiceContent> {
  const content = (await import(`./services/${guide.slug}.ts`)).default
  loaded.set(guide.slug, content)
  return content
}

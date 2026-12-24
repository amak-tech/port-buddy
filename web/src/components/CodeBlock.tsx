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

import { t } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline'

/**
 * A command the reader is meant to run, with a copy button.
 *
 * Used by /install, the documentation pages and the how-to guides, so a snippet looks and behaves
 * the same wherever it appears. The button is icon-only and labelled for screen readers rather than
 * with visible text, which keeps it out of the way of the code itself.
 */
export default function CodeBlock({ code, onCopy }: { code: string, onCopy?: () => void }) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  // Clearing on unmount keeps the timeout from calling setState on a component the reader has
  // already navigated away from.
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      setFailed(true)
      return
    }
    setFailed(false)
    onCopy?.()
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative group">
      <div className="relative bg-canvas border border-line rounded-xl p-4 font-mono text-sm text-ink pr-14">
        <pre className="overflow-x-auto">{code}</pre>
        <button
          type="button"
          onClick={copy}
          className="absolute top-2.5 right-3 p-2 rounded-md bg-canvas text-muted hover:text-ink hover:bg-slate-100 transition-all opacity-80 group-hover:opacity-100 focus:opacity-100"
          title={t("Copy to clipboard")}
          aria-label={copied ? t("Copied to clipboard") : t("Copy to clipboard")}
        >
          {copied ? <CheckIcon className="w-4 h-4 text-green-700" /> : <ClipboardDocumentIcon className="w-4 h-4" />}
        </button>
        {failed && <p role="status" className="text-xs mt-2">{t("Select the command and copy it manually.")}</p>}
      </div>
    </div>
  )
}

'use client'
import { Copy, Check } from "lucide-react"
import { useState } from "react"

export default function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-row gap-2 items-center mb-4 max-w-full">
      <p className="max-w-xs truncate">{text}</p>
      <button
        onClick={handleCopy}
        className="px-3 py-1.5 rounded-lg border text-xs hover:bg-gray-50 transition flex flex-row gap-2 items-center"
      >
        {copied ? 'Copié' : 'Copier'}
        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  )
}
'use client'

import { Check } from "lucide-react"

import { useState } from "react"

export default function SendMailBtn({action, className}: {action : ()=>Promise<void>; className?: string}) {

    const [isSent, setIsSent] = useState<boolean>(false)
    const sendMail = async()=>{
        await action()
        setIsSent(true)
        setTimeout(() => {setIsSent(false)}, 2000);
    }

  return (
    <div className={className}>
        <button onClick={sendMail} className="w-full px-3 py-1.5 rounded-lg bg-brand text-white text-xs hover:bg-[#0e7490] transition flex flex-row flex-nowrap justify-center items-center gap-2">
            {isSent ? <>Envoyé <Check className="w-4 h-4"/></> : "Envoyer par mail" }
        </button>
    </div>
  )
}

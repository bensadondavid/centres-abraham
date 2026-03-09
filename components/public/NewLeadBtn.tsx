'use client'

import {X, Plus } from 'lucide-react'
import { useRef } from 'react'
import { createLead } from '@/actions/createLead'


export default function NewLeadBtn() {

    const dialogRef = useRef<HTMLDialogElement>(null)

    const open = ()=> dialogRef.current?.showModal()
    const close = ()=> dialogRef.current?.close()

    async function handleAction(formData: FormData) {
        await createLead(formData)
        close()
    }

    return (
        <>

        <button onClick={open} className='text-white text-sm bg-brand border rounded-xl flex items-center gap-2 p-2 hover:bg-[#0e7490] transition duration-300'>
            <Plus className='w-4'/>
            <p className='flex flex-row flex-nowrap gap-1'>Ajouter<span className='hidden md:block'>un lead</span></p>
        </button> 
        
        {/* Modal */}
            <dialog ref={dialogRef} className='w-[95vw] md:w-[50%] max-h-[90vh] overflow-y-auto m-auto rounded-2xl p-4 md:p-6 shadow-xl backdrop:bg-black/50'>
            <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-semibold">Nouveau lead</h2>
                <button onClick={close} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
                </button>
            </div>

            <form action={handleAction} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field name="firstName" label="Prénom" required />
                    <Field name="lastName"  label="Nom"    required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field name="phone" label="Téléphone" type="tel" required   />
                    <Field name="email" label="Email"     type="email" required />
                </div>
                    <Field name="weightKg" label="Poids (kg)" type="number" required/>
                <div className="flex flex-col gap-1">
                <label htmlFor="internalComment" className="text-sm text-gray-600">Commentaire interne</label>
                <textarea
                    id="internalComment"
                    name="internalComment"
                    rows={3}
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-none"
                />
                </div>

                <div className="flex flex-col-reverse md:flex-row justify-end gap-2 mt-2">
                <button
                    type="button"
                    onClick={close}
                    className="w-full md:w-auto px-4 py-2 rounded-xl border text-sm hover:bg-gray-50 transition"
                >
                    Annuler
                </button>
                <button
                    type="submit"
                    className="w-full md:w-auto px-4 py-2 rounded-xl bg-brand text-white text-sm hover:bg-[#0e7490] transition"
                >
                    Créer
                </button>
                </div>
            </form>
            </dialog>
        </>
    )
}

function Field({ name, label, type = 'text', required = false }: {
    name: string
    label: string
    type?: string
    required?: boolean
    }) {
    return (
        <div className="flex flex-col gap-1">
        <label htmlFor={name} className="text-sm text-gray-600">{label}</label>
        <input
            id={name}
            name={name}
            type={type}
            required={required}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
        />
        </div>
    )
}

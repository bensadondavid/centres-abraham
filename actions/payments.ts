import Stripe from "stripe";
import { prisma } from "@/lib/data/db";
import { revalidatePath } from "next/cache";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function createPaymentRequest(leadId: string, amount: number) {

    const lead = await prisma.lead.findUnique({where : { id : leadId }})
    if(!lead){
        throw new Error('Lead introuvable')
    }
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Montant invalide")
    }

    const session = await stripe.checkout.sessions.create({
        payment_method_types : ["card"],
        mode : 'payment',
        customer_email : lead.email,
        line_items : [
            {
                price_data : {
                    currency : 'eur',
                    unit_amount: Math.round(amount * 100),
                    product_data: { name: `Paiement - ${lead.firstName} ${lead.lastName}` }
                },
                quantity : 1,

            }
        ],
        metadata : {
            leadId
        },
        success_url : `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/canceled`,
    })

    await prisma.paymentRequest.create({
        data : {
            leadId,
            amount: Math.round(amount * 100),
            currency : 'EUR',
            link : session.url,
            stripeSessionId : session.id
        }
    })
    revalidatePath(`/dashboard/leads/${leadId}`)
    revalidatePath("/dashboard/leads")
}

export async function sendPaymentEmail(paymentRequestId: string) {

    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    const payment = await prisma.paymentRequest.findUnique({
        where: { id: paymentRequestId },
        include: { lead: true },
    })

    if (!payment || !payment.link) throw new Error('Paiement introuvable')

    await resend.emails.send({
        from: 'noreply@centres-abraham.fr',
        to: payment.lead.email,
        subject: 'Votre lien de paiement — Centres Abraham',
        html: `
        <p>Bonjour ${payment.lead.firstName},</p>
        <p>Veuillez procéder au paiement de <strong>${(payment.amount / 100).toFixed(2)}€</strong> en cliquant sur le lien ci-dessous :</p>
        <a href="${payment.link}" style="background:#0e7490;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:16px;">
            Payer maintenant
        </a>
        <p style="margin-top:16px;color:#6b7280;font-size:14px;">Ce lien est valable 24h.</p>
        `,
    })
}

export async function deletePaymentRequest(paymentRequestId: string, leadId: string) {
  await prisma.paymentRequest.delete({ where: { id: paymentRequestId } })
  revalidatePath(`/dashboard/leads/${leadId}`)
}
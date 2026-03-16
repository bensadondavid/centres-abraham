'use server'

import Stripe from "stripe"
import { Resend } from "resend"
import { prisma } from "@/lib/data/db"
import { auth } from "@/lib/auth/auth"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { LeadStatus, PaymentStatus } from "@/lib/generated/prisma/enums"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

async function requireAuth() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error("Non autorisé")
  return session
}

export async function createPaymentRequest(leadId: string, amount: number) {
  await requireAuth()

  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error("Lead introuvable")

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Montant invalide")
  }

  const amountInCents = Math.round(amount * 100)

  const paymentRequest = await prisma.paymentRequest.create({
    data: {
      leadId,
      amount: amountInCents,
      currency: "EUR",
      status: PaymentStatus.NOUVEAU,
    },
  })

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: lead.email,
      line_items: [
        {
          price_data: {
            currency: "eur",
            unit_amount: amountInCents,
            product_data: {
              name: `Paiement - ${lead.firstName ?? ""} ${lead.lastName ?? ""}`.trim(),
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        leadId,
        paymentRequestId: paymentRequest.id,
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/canceled`,
    })

    await prisma.paymentRequest.update({
      where: { id: paymentRequest.id },
      data: {
        link: session.url,
        stripeSessionId: session.id,
        status: PaymentStatus.EN_ATTENTE,
      },
    })
  } catch (error) {
    await prisma.paymentRequest.delete({ where: { id: paymentRequest.id } })
    throw error
  }

  revalidatePath(`/dashboard/leads/${leadId}`)
  revalidatePath("/dashboard/leads")
}

export async function sendPaymentEmail(paymentRequestId: string) {
  await requireAuth()

  const resendApiKey = process.env.RESEND_API_KEY
  if (!resendApiKey) throw new Error("RESEND_API_KEY is missing")

  const resend = new Resend(resendApiKey)

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
    include: { lead: true },
  })

  if (!payment || !payment.link) throw new Error("Paiement introuvable")

  const amount = (payment.amount / 100).toFixed(2)
  const firstName = payment.lead.firstName ?? "cher patient"

  await resend.emails.send({
    from: "noreply@centres-abraham.fr",
    to: payment.lead.email,
    subject: "Votre lien de paiement — Centres Abraham",
    html: `<!DOCTYPE html>
            <html>
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Centres Abraham</title>
            </head>
            <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#111827;">

            <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;background:#f4f4f5;">
            <tr>
            <td align="center">

            <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">

            <!-- Header -->
            <tr>
            <td style="background:#1a1a2e;padding:28px;text-align:center;">
            <img src="https://centres-abraham.fr/logo-centres-abraham.webp" alt="Centres Abraham" height="50" style="display:block;margin:0 auto;">
            </td>
            </tr>

            <!-- Content -->
            <tr>
            <td style="padding:40px 42px;">

            <h1 style="margin:0 0 18px;font-size:22px;font-weight:600;color:#111827;">
            Votre lien de paiement
            </h1>

            <p style="margin:0 0 14px;font-size:15px;color:#4b5563;line-height:1.6;">
            Bonjour ${firstName},
            </p>

            <p style="margin:0 0 20px;font-size:15px;color:#4b5563;line-height:1.6;">
            Afin de finaliser votre demande auprès de <strong>Centres Abraham</strong>, nous vous invitons à procéder au règlement de :
            </p>

            <p style="font-size:24px;font-weight:600;margin:0 0 28px;color:#111827;">
            ${amount} €
            </p>

            <table cellpadding="0" cellspacing="0" style="margin:0 0 26px;">
            <tr>
            <td style="background:#0e7490;border-radius:6px;">
            <a href="${payment.link}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">
            Effectuer le paiement
            </a>
            </td>
            </tr>
            </table>

            <p style="margin:0 0 16px;font-size:14px;color:#6b7280;line-height:1.6;">
            Ce lien de paiement est valable pendant <strong>24 heures</strong>. Passé ce délai, un nouveau lien devra être généré.
            </p>

            <p style="margin:0;font-size:14px;color:#6b7280;line-height:1.6;">
            Si vous avez la moindre question, vous pouvez nous contacter à l'adresse suivante :
            <a href="mailto:centresabraham@gmail.com" style="color:#0e7490;text-decoration:none;font-weight:500;">centresabraham@gmail.com</a>
            </p>

            </td>
            </tr>

            <!-- Footer -->
            <tr>
            <td style="padding:22px 40px;border-top:1px solid #f1f5f9;text-align:center;background:#fafafa;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">
            © ${new Date().getFullYear()} Centres Abraham — Tous droits réservés
            </p>
            </td>
            </tr>

            </table>

            </td>
            </tr>
            </table>

            </body>
            </html>`
  })

  // Mise à jour du statut du lead
  await prisma.lead.update({
    where: { id: payment.leadId },
    data: { status: LeadStatus.LIEN_ENVOYE },
  })

  revalidatePath(`/dashboard/leads/${payment.leadId}`)
  revalidatePath("/dashboard/leads")
}

export async function deletePaymentRequest(paymentRequestId: string, leadId: string) {
  await requireAuth()

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
  })

  if (!payment) throw new Error("Paiement introuvable")
  if (payment.status === PaymentStatus.PAYE) {
    throw new Error("Impossible de supprimer un paiement déjà effectué")
  }

  // Expirer la session Stripe avant de supprimer
  if (payment.stripeSessionId) {
    try {
      await stripe.checkout.sessions.expire(payment.stripeSessionId)
    } catch {
      // La session est peut-être déjà expirée, on continue
    }
  }

  await prisma.paymentRequest.delete({ where: { id: paymentRequestId } })

  revalidatePath(`/dashboard/leads/${leadId}`)
  revalidatePath("/dashboard/leads")
}
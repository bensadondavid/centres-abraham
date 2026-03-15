import Stripe from "stripe"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/data/db"
import { LeadStatus, PaymentStatus } from "@/lib/generated/prisma/enums"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

async function markPaymentAsPaid(session: Stripe.Checkout.Session) {
  if (!session.id) {
    console.warn("Session Stripe sans id")
    return
  }

  const paymentRequest = session.metadata?.paymentRequestId
    ? await prisma.paymentRequest.findUnique({
        where: { id: session.metadata.paymentRequestId },
      })
    : await prisma.paymentRequest.findUnique({
        where: { stripeSessionId: session.id },
      })

  if (!paymentRequest) {
    console.warn(`Aucun paymentRequest trouvé pour session ${session.id}`)
    return
  }

  if (paymentRequest.status === PaymentStatus.PAYE) {
    return
  }

  await prisma.$transaction(async (tx) => {
    await tx.paymentRequest.update({
      where: { id: paymentRequest.id },
      data: { status: PaymentStatus.PAYE },
    })

    await tx.lead.update({
      where: { id: paymentRequest.leadId },
      data: { status: LeadStatus.PAYE },
    })
  })

  console.log("Paiement confirmé", {
    paymentRequestId: paymentRequest.id,
    stripeSessionId: session.id,
    leadId: paymentRequest.leadId,
  })
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "Signature manquante" }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error("Stripe webhook invalide :", error)
    return NextResponse.json({ error: "Webhook invalide" }, { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session

        if (session.payment_status !== "paid") {
          console.warn("checkout.session.completed reçu mais paiement non payé", {
            sessionId: session.id,
            paymentStatus: session.payment_status,
          })
          return NextResponse.json({ received: true })
        }

        await markPaymentAsPaid(session)
        return NextResponse.json({ received: true })
      }

      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session
        await markPaymentAsPaid(session)
        return NextResponse.json({ received: true })
      }

      default:
        console.log("Événement Stripe ignoré", { type: event.type })
        return NextResponse.json({ received: true })
    }
  } catch (error) {
    console.error("Erreur traitement webhook Stripe :", error)
    return NextResponse.json(
      { error: "Erreur interne webhook" },
      { status: 500 }
    )
  }
}
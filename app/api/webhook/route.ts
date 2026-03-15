import Stripe from "stripe"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/data/db"
import { LeadStatus, PaymentStatus } from "@/lib/generated/prisma/enums"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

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
    if (event.type !== "checkout.session.completed") {
      return NextResponse.json({ received: true })
    }

    const session = event.data.object as Stripe.Checkout.Session

    if (!session.id) {
      console.warn("Session Stripe sans id")
      return NextResponse.json({ received: true })
    }

    const paymentRequest = await prisma.paymentRequest.findUnique({
      where: { stripeSessionId: session.id },
    })

    if (!paymentRequest) {
      console.warn(`Aucun paymentRequest trouvé pour session ${session.id}`)
      return NextResponse.json({ received: true })
    }

    if (paymentRequest.status === PaymentStatus.PAYE) {
      return NextResponse.json({ received: true })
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

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Erreur traitement webhook Stripe :", error)
    return NextResponse.json(
      { error: "Erreur interne webhook" },
      { status: 500 }
    )
  }
}
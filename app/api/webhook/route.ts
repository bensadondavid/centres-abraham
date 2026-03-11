import Stripe from "stripe"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/data/db"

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
  } catch {
    return NextResponse.json({ error: "Webhook invalide" }, { status: 400 })
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.Checkout.Session

  if (!session.id) {
    return NextResponse.json({ received: true })
  }

  const paymentRequest = await prisma.paymentRequest.findFirst({
    where: { stripeSessionId: session.id },
  })

  if (!paymentRequest) {
    return NextResponse.json({ received: true })
  }

  if (paymentRequest.status === "PAYE") {
    return NextResponse.json({ received: true })
  }

  await prisma.paymentRequest.update({
    where: { id: paymentRequest.id },
    data: { status: "PAYE" },
  })

  const leadId = session.metadata?.leadId

  if (leadId) {
    await prisma.lead.update({
      where: { id: leadId },
      data: { status: "PAYE" },
    })
  }

  return NextResponse.json({ received: true })
}
import Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/data/db'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req : NextRequest) {

    const body = await req.text()
    const signature = req.headers.get('stripe-signature')!

    let event : Stripe.Event

    try{
        event = stripe.webhooks.constructEvent(
            body, 
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        )
    }
    catch{
        return NextResponse.json({ error: 'Webhook invalide' }, { status: 400 })
    }
    if(event.type !== 'checkout.session.completed'){
        return NextResponse.json({error : 'checkout session non aboutie'}, {status : 400})
    }

    const session = event.data.object

    await prisma.paymentRequest.updateMany({
        where : { stripeSessionId : session.id },
        data : { status : "PAYE" }
    })
    const leadId = session.metadata?.leadId
    
    if (leadId) {
        await prisma.lead.update({
        where: { id: leadId },
        data: { status: 'PAYE' },
        })
    }


    return NextResponse.json({received : true})
}

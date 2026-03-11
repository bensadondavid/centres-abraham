import Stripe from "stripe";
import { Resend } from "resend";
import { prisma } from "@/lib/data/db";
import { auth } from "@/lib/auth/auth";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY);

async function requireAuth() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Non autorisé");
  return session;
}

export async function createPaymentRequest(leadId: string, amount: number) {
  await requireAuth();

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) throw new Error("Lead introuvable");

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Montant invalide");
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    customer_email: lead.email,
    line_items: [
      {
        price_data: {
          currency: "eur",
          unit_amount: Math.round(amount * 100),
          product_data: { name: `Paiement - ${lead.firstName} ${lead.lastName}` },
        },
        quantity: 1,
      },
    ],
    metadata: { leadId },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/canceled`,
  });

  await prisma.paymentRequest.create({
    data: {
      leadId,
      amount: Math.round(amount * 100),
      currency: "EUR",
      link: session.url,
      stripeSessionId: session.id,
    },
  });

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
}

export async function sendPaymentEmail(paymentRequestId: string) {
  await requireAuth();

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
    include: { lead: true },
  });

  if (!payment || !payment.link) throw new Error("Paiement introuvable");

  const amount = (payment.amount / 100).toFixed(2);
  const firstName = payment.lead.firstName ?? "cher patient";

  await resend.emails.send({
    from: "noreply@centres-abraham.fr",
    to: payment.lead.email,
    subject: "Votre lien de paiement — Centres Abraham",
    html: `<!DOCTYPE html>
            <html>
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,sans-serif;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
                <tr>
                <td align="center">
                    <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">

                    <!-- Header -->
                    <tr>
                        <td style="background:#1a1a2e;padding:32px 40px;text-align:center;">
                        <img src="https://centres-abraham.fr/logo-centres-abraham.webp" alt="Centres Abraham" height="48" style="display:block;margin:0 auto;">
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:40px;">
                        <h1 style="margin:0 0 16px;font-size:22px;color:#111827;">Votre lien de paiement</h1>
                        <p style="margin:0 0 8px;color:#6b7280;line-height:1.6;">Bonjour ${firstName},</p>
                        <p style="margin:0 0 24px;color:#6b7280;line-height:1.6;">
                            Veuillez procéder au règlement de <strong style="color:#111827;">${amount}€</strong> en cliquant sur le bouton ci-dessous.
                        </p>
                        <table cellpadding="0" cellspacing="0">
                            <tr>
                            <td style="border-radius:6px;background:#0e7490;">
                                <a href="${payment.link}" style="display:inline-block;padding:14px 28px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">
                                Payer maintenant
                                </a>
                            </td>
                            </tr>
                        </table>
                        <p style="margin:24px 0 0;color:#9ca3af;font-size:13px;line-height:1.6;">
                            Ce lien est valable 24h. Si vous avez des questions, contactez-nous à <a href="mailto:centres-abraham@gmail.com" style="color:#0e7490;">centres-abraham@gmail.com</a>.
                        </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding:24px 40px;border-top:1px solid #f3f4f6;text-align:center;">
                        <p style="margin:0;color:#9ca3af;font-size:12px;">
                            © ${new Date().getFullYear()} Centres Abraham — Tous droits réservés
                        </p>
                        </td>
                    </tr>

                    </table>
                </td>
                </tr>
            </table>
            </body>
            </html>`,
            });

  // Mise à jour du statut du lead
  await prisma.lead.update({
    where: { id: payment.leadId },
    data: { status: "LIEN_ENVOYE" },
  });

  revalidatePath(`/dashboard/leads/${payment.leadId}`);
  revalidatePath("/dashboard/leads");
}

export async function deletePaymentRequest(paymentRequestId: string, leadId: string) {
  await requireAuth();

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
  });

  if (!payment) throw new Error("Paiement introuvable");
  if (payment.status === "PAYE") {
    throw new Error("Impossible de supprimer un paiement déjà effectué");
  }

  // Expirer la session Stripe avant de supprimer
  if (payment.stripeSessionId) {
    try {
      await stripe.checkout.sessions.expire(payment.stripeSessionId)
    } catch {
      // La session est peut-être déjà expirée, on continue
    }
  }

  await prisma.paymentRequest.delete({ where: { id: paymentRequestId } });

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
}
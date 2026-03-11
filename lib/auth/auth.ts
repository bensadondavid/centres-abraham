import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/lib/data/db"
import { Resend } from "resend"

const resendApiKey = process.env.RESEND_API_KEY

if (!resendApiKey) {
  throw new Error("RESEND_API_KEY is missing")
}

const resend = new Resend(resendApiKey)

export const auth = betterAuth({
  baseURL : process.env.BETTER_AUTH_URL,
  trustedOrigins : [
    "https://centres-abraham.fr",
    "https://www.centres-abraham.fr",
  ],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    sendResetPassword: async ({ user, url }) => {
      await resend.emails.send({
        from: 'noreply@centres-abraham.fr',
        to: user.email,
        subject: 'Réinitialisation de mot de passe',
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
                                      <h1 style="margin:0 0 16px;font-size:22px;color:#111827;">Réinitialisation de mot de passe</h1>
                                      <p style="margin:0 0 24px;color:#6b7280;line-height:1.6;">
                                        Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.
                                      </p>
                                      <table cellpadding="0" cellspacing="0">
                                        <tr>
                                          <td style="border-radius:6px;background:#2563eb;">
                                            <a href="${url}" style="display:inline-block;padding:14px 28px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">
                                              Réinitialiser mon mot de passe
                                            </a>
                                          </td>
                                        </tr>
                                      </table>
                                      <p style="margin:24px 0 0;color:#9ca3af;font-size:13px;line-height:1.6;">
                                        Ce lien expire dans 1 heure. Si vous n'avez pas fait cette demande, ignorez cet email.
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
      })
    },
  },
  session: {
    expiresIn: 60 * 60 * 24,
    updateAge: 60 * 60,
  },
})

export type Session = typeof auth.$Infer.Session
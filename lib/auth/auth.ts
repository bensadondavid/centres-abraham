import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/lib/data/db"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    sendResetPassword: async ({ user, url }) => {
      await resend.emails.send({
        from: 'noreply@centres-abraham.fr',
        to: user.email,
        subject: 'Réinitialisation de mot de passe',
        html: `<p>Clique sur ce lien pour réinitialiser ton mot de passe : <a href="${url}">${url}</a></p>`,
      })
    },
  },
  session: {
    expiresIn: 60 * 60 * 24,
    updateAge: 60 * 60,
  },
})

export type Session = typeof auth.$Infer.Session
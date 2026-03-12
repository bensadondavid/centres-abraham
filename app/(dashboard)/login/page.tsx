import LoginPageClient from "@/components/public/LoginPageClient";
import { Suspense } from "react";


export default function Login (){
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <LoginPageClient />
    </Suspense>
  )
}
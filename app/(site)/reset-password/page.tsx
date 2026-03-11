import ResetPasswordPage from "@/components/public/ResetPasswordPage";
import { Suspense } from "react";


export default function Login (){
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <ResetPasswordPage />
    </Suspense>
  )
}
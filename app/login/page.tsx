import { redirect } from "next/navigation";
import { currentSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentSession()) redirect("/");
  return (
    <div className="login">
      <main className="login-main">
        <div className="login-stack">
          <div className="brand">
            <b>Investor</b>
            <span>Snackible</span>
          </div>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}

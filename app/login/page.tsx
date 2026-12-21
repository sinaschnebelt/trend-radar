import { MULTI_USER } from "@/lib/modus";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ weiter?: string }>;
}) {
  const { weiter } = await searchParams;
  return (
    <main className="zentriert">
      <LoginForm weiter={weiter ?? "/"} multi={MULTI_USER} />
    </main>
  );
}

import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ weiter?: string }>;
}) {
  const { weiter } = await searchParams;
  return (
    <main className="zentriert">
      <LoginForm weiter={weiter ?? "/"} />
    </main>
  );
}

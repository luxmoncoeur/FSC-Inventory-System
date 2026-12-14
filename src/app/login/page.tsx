import Image from "next/image";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center">
      <div className="card flex w-full max-w-sm flex-col items-center gap-6 p-6 sm:p-8">
        <Image src="/fsc-logo.png" alt="FAITH Student Council logo" width={72} height={72} className="size-18 rounded-full ring-1 ring-gold/40" priority />
        <div className="text-center">
          <h1 className="text-brand text-2xl font-bold tracking-tight">FSC Inventory</h1>
          <p className="mt-1 text-sm text-muted">FAITH Student Council · members only</p>
        </div>
        <LoginForm next={typeof next === "string" ? next : ""} />
      </div>
    </div>
  );
}

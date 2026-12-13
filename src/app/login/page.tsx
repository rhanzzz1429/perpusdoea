import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login Petugas | Perpustakaan SMAN 2 Pasuruan",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-violet-50 px-4 py-10">
      <LoginForm />
    </main>
  );
}

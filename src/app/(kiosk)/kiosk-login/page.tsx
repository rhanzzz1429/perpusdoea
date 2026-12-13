"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function KioskLoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const expectedPin = process.env.NEXT_PUBLIC_KIOSK_PIN ?? "CIHUYY";
    if (pin !== expectedPin) {
      setError("PIN Kiosk salah. Silakan coba lagi.");
      return;
    }
    sessionStorage.setItem("kiosk_auth", "true");
    router.replace("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-indigo-950 via-violet-950 to-purple-900 px-5 text-white">
      <Card className="w-full max-w-sm border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-center text-xl text-white">Buka Kiosk</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              aria-label="Masukkan PIN Kiosk"
              autoComplete="off"
              className="h-12 border-white/30 bg-white text-indigo-950"
              name="pin"
              onChange={(event) => {
                setPin(event.target.value);
                setError("");
              }}
              placeholder="Masukkan PIN Kiosk"
              required
              type="password"
              value={pin}
            />
            <Button className="h-11 w-full bg-violet-600 text-white hover:bg-violet-700" type="submit">
              Buka Kiosk
            </Button>
            <p aria-live="polite" className="min-h-5 text-center text-sm text-red-400" role="alert">
              {error}
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

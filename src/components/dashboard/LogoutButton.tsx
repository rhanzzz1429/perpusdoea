"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        setIsLoading(false);
        return;
      }
      router.replace("/login");
      router.refresh();
    } catch {
      setIsLoading(false);
    }
  }

  return (
    <Button
      className="h-9 border-slate-200 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
      disabled={isLoading}
      onClick={() => void handleLogout()}
      size="sm"
      type="button"
      variant="outline"
    >
      {isLoading ? (
        <>
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          <span>Keluar...</span>
        </>
      ) : (
        <>
          <LogOut aria-hidden="true" className="size-4" />
          <span>Logout</span>
        </>
      )}
    </Button>
  );
}

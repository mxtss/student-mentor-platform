"use client";
import { useEffect, useState } from "react";
import AuthForm from "@/components/AuthForm";
import Dashboard from "@/components/Dashboard";
import { api, getToken, supabase } from "@/lib/client";
import type { Me } from "@/types";

export default function Home() {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const load = async () => {
    if (await getToken()) setMe(await api<Me>("/me"));
  };

  useEffect(() => {
    load().catch(console.error).finally(() => setReady(true));
  }, []);

  if (!ready) return <p className="p-6">Loading</p>;
  if (!me) return <AuthForm onSignedIn={load} />;
  return <Dashboard me={me} onSignOut={async () => { await supabase.auth.signOut(); setMe(null); }} />;
}

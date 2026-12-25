import { useState } from "react";
import { useLocation } from "wouter";
import IntroSplash from "@/components/IntroSplash";
import { readEnv, roomAllowed } from "@/lib/canRunRoom";
import { fade } from "@/lib/fadeTo";
import Desktop from "@/os/Desktop";
import type { OpenRequest } from "@/os/types";

const WELCOME: OpenRequest = { app: "welcome" };

/** RohitOS without the room: at /os for visitors who skip it, and at / where the room cannot run. */
export default function OsPage() {
  const [path, navigate] = useLocation();
  const [hasRoom] = useState(() => path === "/os" && roomAllowed(readEnv()));
  return (
    <main className="fixed inset-0 isolate overflow-hidden bg-[#0a0a0f] text-white">
      <h1 className="sr-only">Rohit Mandwade, AI Engineer</h1>
      <IntroSplash />
      <Desktop phase="os" request={WELCOME} onBack={hasRoom ? () => fade(navigate, "/") : undefined} />
    </main>
  );
}

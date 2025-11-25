// components/LiveRefresher.js
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Composant client qui force un refresh de la page
 * toutes les X millisecondes.
 *
 * Exemple : <LiveRefresher intervalMs={5000} />  → refresh toutes les 5 sec
 */
export default function LiveRefresher({ intervalMs = 5000 }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      router.refresh();
    }, intervalMs);

    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}

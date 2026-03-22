import React, { useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { API } from "@/lib/constants";

export function AuthCallback({ onAuthComplete }) {
  const hasProcessed = useRef(false);

  useEffect(() => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processSession = async () => {
      const hash = window.location.hash;
      const sessionIdMatch = hash.match(/session_id=([^&]+)/);

      if (!sessionIdMatch) {
        window.location.href = "/";
        return;
      }

      const sessionId = sessionIdMatch[1];

      try {
        const response = await fetch(`${API}/auth/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ session_id: sessionId }),
        });

        if (!response.ok) throw new Error("Auth failed");

        const data = await response.json();
        onAuthComplete(data.user);
        window.history.replaceState({}, document.title, "/");
      } catch (error) {
        console.error("Auth error:", error);
        window.location.href = "/";
      }
    };

    processSession();
  }, [onAuthComplete]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card>
        <CardContent className="p-8">
          <p>Completing authentication...</p>
        </CardContent>
      </Card>
    </div>
  );
}

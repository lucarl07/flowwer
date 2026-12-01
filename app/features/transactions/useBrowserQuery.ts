import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

// As chamadas dependem do navegador porque o cliente existente lê o token do localStorage.
export function useBrowserQuery<T>(
  key: readonly unknown[],
  queryFn: () => Promise<T>,
  enabled = true,
) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const visual =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("visual");
  return useQuery({
    queryKey: [...key, visual ? "visual" : "api"],
    queryFn,
    enabled: ready && enabled,
    retry: false,
  });
}

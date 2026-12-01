import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

// As chamadas dependem do navegador porque o cliente existente lê o token do localStorage.
export function useBrowserQuery<T>(
  key: readonly unknown[],
  queryFn: () => Promise<T>,
) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return useQuery({ queryKey: key, queryFn, enabled: ready, retry: false });
}

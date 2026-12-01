import { QueryClient } from "@tanstack/react-query";
import { queries } from "@testing-library/react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { 
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60,
    },
  },
});

export default queryClient;

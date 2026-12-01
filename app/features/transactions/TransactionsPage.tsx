import { useQuery } from "@tanstack/react-query"
import { buscarMovimentacoes } from "~/api/transactions.api"

export default function TransactionsPage() {
  const { data, error, status } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => buscarMovimentacoes()
  })

  return (
    <h1>Página de Movimentações</h1>
  )
}


import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SaveCategoriesPage from "../categories/SaveCategoriesPage";
import TransactionsPage from "./TransactionsPage";

vi.mock("~/api/categories.api", () => ({
  buscarCategorias: vi.fn(),
  criarCategoria: vi.fn(),
}));
vi.mock("~/api/transactions.api", () => ({
  buscarMovimentacoes: vi.fn(),
  excluirMovimentacao: vi.fn(),
}));
import { buscarCategorias, criarCategoria } from "~/api/categories.api";
import { buscarMovimentacoes } from "~/api/transactions.api";

function renderPage(page: React.ReactNode, path: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path} element={page} />
          <Route path="/categories" element={<p>Lista de categorias</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("telas financeiras", () => {
  beforeEach(() => vi.resetAllMocks());
  it("cria uma categoria com nome e classificação informados", async () => {
    vi.mocked(criarCategoria).mockResolvedValue({
      id: 1,
      nome: "Alimentação",
      tipo: "gasto",
    });
    renderPage(<SaveCategoriesPage />, "/categories/create");
    fireEvent.change(screen.getByLabelText("Nome da categoria"), {
      target: { value: "Alimentação" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(criarCategoria).toHaveBeenCalledWith({
        nome: "Alimentação",
        tipo: "gasto",
      }),
    );
    expect(await screen.findByText("Lista de categorias")).toBeInTheDocument();
  });
  it("mostra erro em vez de dados fictícios quando a API falha", async () => {
    vi.mocked(buscarCategorias).mockResolvedValue([]);
    vi.mocked(buscarMovimentacoes).mockRejectedValue(new Error("indisponível"));
    renderPage(<TransactionsPage />, "/transactions");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível carregar movimentações",
    );
  });
  it("informa contrato incompatível sem quebrar a tela", async () => {
    vi.mocked(buscarCategorias).mockResolvedValue([]);
    vi.mocked(buscarMovimentacoes).mockResolvedValue([
      { id: 1, categoriaId: 2, tipo: "SAIDA", dataMovimentacao: "2026-11-01" },
    ] as never);
    renderPage(<TransactionsPage />, "/transactions");
    expect(await screen.findByRole("alert")).toHaveTextContent("incompatível");
  });
});

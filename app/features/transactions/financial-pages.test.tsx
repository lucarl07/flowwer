import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SaveCategoriesPage from "../categories/SaveCategoriesPage";
import SaveTransactionPage from "./SaveTransactionPage";
import TransactionsPage from "./TransactionsPage";

vi.mock("~/api/categories.api", () => ({
  buscarCategorias: vi.fn(),
  criarCategoria: vi.fn(),
}));
vi.mock("~/api/transactions.api", () => ({
  buscarMovimentacao: vi.fn(),
  buscarMovimentacoes: vi.fn(),
  criarMovimentacao: vi.fn(),
  atualizarMovimentacao: vi.fn(),
  excluirMovimentacao: vi.fn(),
}));
vi.mock("~/api/dashboard.api", () => ({
  buscarResumoDashboard: vi.fn(),
}));
import { buscarCategorias, criarCategoria } from "~/api/categories.api";
import { buscarResumoDashboard } from "~/api/dashboard.api";
import {
  criarMovimentacao,
  buscarMovimentacoes,
  excluirMovimentacao,
} from "~/api/transactions.api";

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

function pageResponse<T>(content: T[]) {
  const sort = { empty: true, sorted: false, unsorted: true };
  return {
    content,
    empty: content.length === 0,
    first: true,
    last: true,
    number: 0,
    numberOfElements: content.length,
    pageable: {
      offset: 0,
      pageNumber: 0,
      pageSize: 10,
      paged: true,
      sort,
      unpaged: false,
    },
    size: 10,
    sort,
    totalElements: content.length,
    totalPages: content.length === 0 ? 0 : 1,
  };
}

describe("telas financeiras", () => {
  beforeEach(() => vi.resetAllMocks());
  afterEach(() => vi.restoreAllMocks());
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
  it("exclui uma movimentação usando sua identificação", async () => {
    vi.mocked(buscarCategorias).mockResolvedValue([]);
    vi.mocked(buscarMovimentacoes).mockResolvedValue(
      pageResponse([
        {
          id: 7,
          categoriaId: 1,
          tipo: "SAIDA",
          descricao: "Café",
          valor: 500,
          dataMovimentacao: new Date().toISOString().slice(0, 10),
          tags: [{ id: 2, nome: "Pessoal" }],
          repeticao: "mensal",
        },
      ]) as never,
    );
    vi.mocked(excluirMovimentacao).mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);

    renderPage(<TransactionsPage />, "/transactions");
    fireEvent.click(await screen.findByRole("button", { name: "Excluir Café" }));
    expect(buscarMovimentacoes).toHaveBeenCalledWith(0);
    expect(screen.getByText("Despesa")).toBeInTheDocument();
    expect(screen.queryByText("Pessoal")).not.toBeInTheDocument();
    expect(screen.queryByText("mensal")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Filtrar por tag")).not.toBeInTheDocument();

    await waitFor(() =>
      expect(excluirMovimentacao.mock.calls[0]?.[0]).toBe(7),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Movimentação excluída.",
    );
  });
  it("mostra ENTRADA como receita", async () => {
    vi.mocked(buscarCategorias).mockResolvedValue([]);
    vi.mocked(buscarMovimentacoes).mockResolvedValue(
      pageResponse([
        {
          id: 8,
          categoriaId: 1,
          tipo: "ENTRADA",
          descricao: "Salário",
          valor: 100000,
          dataMovimentacao: new Date().toISOString().slice(0, 10),
        },
      ]) as never,
    );

    renderPage(<TransactionsPage />, "/transactions");

    expect(await screen.findByText("Receita")).toBeInTheDocument();
    expect(screen.queryByText("Despesa")).not.toBeInTheDocument();
  });
  it("não mostra opções de tags ou repetições no formulário", () => {
    vi.mocked(buscarCategorias).mockResolvedValue([]);
    vi.mocked(buscarResumoDashboard).mockResolvedValue({
      saldo_atual: 0,
      total_receitas: 0,
      total_despesas: 0,
      gastos_por_categoria: [],
      evolucao_mensal: [],
    });

    renderPage(<SaveTransactionPage />, "/transactions/create");

    expect(screen.queryByLabelText("Tag")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Repetir")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Repetir até")).not.toBeInTheDocument();
  });
  it("envia o payload de criação no contrato da API", async () => {
    vi.mocked(buscarCategorias).mockResolvedValue([
      { id: 3, nome: "Casa", tipo: "gasto" },
    ]);
    vi.mocked(buscarResumoDashboard).mockResolvedValue({
      saldo_atual: 0,
      total_receitas: 0,
      total_despesas: 0,
      gastos_por_categoria: [],
      evolucao_mensal: [],
    });
    vi.mocked(criarMovimentacao).mockResolvedValue({
      id: 10,
      categoriaId: 3,
      tipo: "SAIDA",
      descricao: "as",
      valor: 11100,
      dataMovimentacao: "2026-11-20",
    });

    renderPage(<SaveTransactionPage />, "/transactions/create");
    await screen.findByRole("option", { name: "Casa" });
    fireEvent.change(screen.getByLabelText("Descrição"), {
      target: { value: "as" },
    });
    fireEvent.change(screen.getByLabelText("Valor"), {
      target: { value: "111" },
    });
    fireEvent.change(screen.getByLabelText("Data"), {
      target: { value: "2026-11-20" },
    });
    fireEvent.change(screen.getByLabelText("Categoria"), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(criarMovimentacao).toHaveBeenCalledWith({
        descricao: "as",
        valor: 11100,
        tipo: "SAIDA",
        dataMovimentacao: "2026-11-20",
        categoriaId: 3,
      }),
    );
  });
});

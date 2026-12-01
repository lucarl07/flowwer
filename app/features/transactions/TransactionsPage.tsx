import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
  buscarMovimentacoes,
  excluirMovimentacao,
} from "~/api/transactions.api";
import { buscarTags } from "~/api/tags.api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { buscarCategorias } from "~/api/categories.api";
import editIcon from "~/assets/icons/ediçao/editar.png";
import deleteIcon from "~/assets/icons/ediçao/deletar.png";
import { formatCurrency, fromCentavos, type Centavos } from "~/utils/money";
import { useBrowserQuery } from "./useBrowserQuery";
import styles from "./Transactions.module.css";

export default function TransactionsPage() {
  const location = useLocation();
  const visual =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("visual");
  const [month, setMonth] = useState(() =>
    visual
      ? new Date(2026, 10, 1)
      : new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const client = useQueryClient();
  const tags = useBrowserQuery(["tags"], buscarTags, visual);
  const remove = useMutation({
    mutationFn: excluirMovimentacao,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["movimentacoes"] });
      await client.invalidateQueries({ queryKey: ["dashboard"] });
      await client.invalidateQueries({ queryKey: ["categorias"] });
    },
  });
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const transactions = useBrowserQuery(
    [
      "movimentacoes",
      page,
      ...(visual ? [monthKey, category, tagFilter, search] : []),
    ],
    () =>
      buscarMovimentacoes(
        page,
        10,
        visual
          ? {
              mes: monthKey,
              categoria: category,
              tag: tagFilter,
              busca: search,
            }
          : undefined,
      ),
  );
  const categories = useBrowserQuery(["categorias"], buscarCategorias);
  const validResponse =
    Array.isArray(transactions.data) &&
    transactions.data.every(
      (item) =>
        item &&
        typeof item.id === "number" &&
        typeof item.categoria_id === "number" &&
        (item.tipo === "gasto" || item.tipo === "ganho") &&
        typeof item.descricao === "string" &&
        typeof item.valor === "number" &&
        Number.isFinite(item.valor) &&
        typeof item.data_movimentacao === "string" &&
        /^\d{4}-\d{2}-\d{2}/.test(item.data_movimentacao) &&
        (item.tags == null ||
          (Array.isArray(item.tags) &&
            item.tags.every(
              (tag) =>
                tag &&
                typeof tag.id === "number" &&
                typeof tag.nome === "string",
            ))),
    );
  const items = validResponse ? transactions.data! : [];
  const filtered = items.filter((item) => {
    const [year, monthNumber] = item.data_movimentacao
      .slice(0, 10)
      .split("-")
      .map(Number);
    return (
      year === month.getFullYear() &&
      monthNumber === month.getMonth() + 1 &&
      (!category || String(item.categoria_id) === category) &&
      (!tagFilter || item.tags?.some((t) => String(t.id) === tagFilter)) &&
      item.descricao
        .toLocaleLowerCase("pt-BR")
        .includes(search.toLocaleLowerCase("pt-BR"))
    );
  });
  const changeMonth = (amount: number) => {
    setPage(1);
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));
  };
  return (
    <main className={`${styles.page} ${styles.transactionListPage}`}>
      <section className={`${styles.panel} ${styles.transactionListPanel}`}>
        {(location.state?.success || remove.isSuccess) && <p role="status">{remove.isSuccess ? "Movimentação excluída." : location.state.success}</p>}
        <header className={styles.month}>
          <button onClick={() => changeMonth(-1)} aria-label="Mês anterior">
            ‹
          </button>
          <h1>
            {month.toLocaleDateString("pt-BR", { month: "long" })}{" "}
            {month.getFullYear()}
          </h1>
          <button onClick={() => changeMonth(1)} aria-label="Próximo mês">
            ›
          </button>
        </header>
        <div className={styles.filters}>
          <label>
            <span className={styles.srOnly}>Filtrar por categoria</span>
            <select
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
            >
              <option value="">Categorias</option>
              {(Array.isArray(categories.data) ? categories.data : []).map(
                (c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ),
              )}
            </select>
          </label>
          <label>
            <span className={styles.srOnly}>Filtrar por tag</span>
            <select
              disabled={!visual}
              value={tagFilter}
              onChange={(e) => {
                setPage(1);
                setTagFilter(e.target.value);
              }}
            >
              <option value="">Tags</option>
              {visual &&
                tags.data?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
            </select>
          </label>
          <details>
            <summary>Pesquisar</summary>
            <label>
              Descrição
              <input
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
            </label>
          </details>
        </div>
        {transactions.isPending ? (
          <p>Carregando movimentações…</p>
        ) : transactions.isError ? (
          <p role="alert">
            Não foi possível carregar movimentações. Verifique a conexão com a
            API.
          </p>
        ) : !validResponse ? (
          <p role="alert">
            A resposta da API de movimentações é incompatível com esta tela.
          </p>
        ) : filtered.length === 0 ? (
          <p>Nenhuma movimentação nesta página para os filtros selecionados.</p>
        ) : (
          <ul className={styles.list}>
            {filtered.map((item) => (
              <li className={styles.row} key={item.id}>
                <div className={styles.date}>
                  <strong>
                    {new Date(
                      `${item.data_movimentacao.slice(0, 10)}T12:00:00`,
                    ).toLocaleDateString("pt-BR", { day: "2-digit" })}
                  </strong>
                  <span>
                    {new Date(`${item.data_movimentacao.slice(0, 10)}T12:00:00`)
                      .toLocaleDateString("pt-BR", { month: "short" })
                      .replace(".", "")}
                  </span>
                </div>
                <div className={styles.description}>
                  <strong>
                    {item.descricao}
                    {item.repeticao && item.repeticao !== "nenhuma" && (
                      <span className={styles.recurring}> ⇄</span>
                    )}
                    {item.repeticao && item.repeticao !== "nenhuma" && (
                      <small className={styles.monthly}>{item.repeticao}</small>
                    )}
                  </strong>
                  <span>
                    {item.categoria?.nome ??
                      (Array.isArray(categories.data)
                        ? categories.data
                        : []
                      ).find((c) => c.id === item.categoria_id)?.nome ??
                      "Categoria indisponível"}
                  </span>
                  <div>
                    {item.tags?.map((tag) => (
                      <small key={tag.id}>{tag.nome}</small>
                    ))}
                  </div>
                </div>
                <span
                  className={`${styles.kind} ${item.tipo === "ganho" ? styles.income : styles.expense}`}
                >
                  {item.tipo}
                </span>
                <strong className={styles.amount}>
                  {formatCurrency(fromCentavos(item.valor as Centavos)).replace(
                    /^R\$\s*/,
                    "",
                  )}
                </strong>
                <Link
                  className={`${styles.iconButton} ${styles.pink}`}
                  to={visual ? `/transactions/edit/${item.id}?visual=1` : "#"}
                  onClick={(e) => {
                    if (!visual) e.preventDefault();
                  }}
                  aria-disabled={!visual}
                  title={
                    visual
                      ? "Editar movimentação"
                      : "Edição depende de integração"
                  }
                  aria-label={
                    visual ? `Editar ${item.descricao}` : "Editar indisponível"
                  }
                >
                  <img src={editIcon} alt="" />
                </Link>
                <button
                  className={`${styles.iconButton} ${styles.green}`}
                  disabled={!visual || remove.isPending}
                  onClick={() => {
                    if (
                      window.confirm(
                        `Excluir a movimentação "${item.descricao}"?`,
                      )
                    )
                      remove.mutate(item.id);
                  }}
                  title={
                    visual
                      ? "Excluir movimentação"
                      : "Exclusão depende de integração"
                  }
                  aria-label={
                    visual
                      ? `Excluir ${item.descricao}`
                      : "Excluir indisponível"
                  }
                >
                  <img src={deleteIcon} alt="" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {remove.isError && (
          <p role="alert">Não foi possível excluir: {remove.error.message}</p>
        )}
        <div className={styles.bottom}>
          <div
            className={styles.pagination}
            hidden={page === 1 && items.length < 10}
          >
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Anterior
            </button>
            <span>Página {page}</span>
            <button
              disabled={items.length < 10}
              onClick={() => setPage(page + 1)}
            >
              Próxima
            </button>
          </div>
          <Link
            className={styles.primary}
            to={`/transactions/create${visual ? "?visual=1" : ""}`}
          >
            + registrar movimentação
          </Link>
        </div>
      </section>
    </main>
  );
}


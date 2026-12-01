import { useState } from "react";
import { Link } from "react-router";
import { buscarMovimentacoes } from "~/api/transactions.api";
import { buscarCategorias } from "~/api/categories.api";
import editIcon from "~/assets/icons/ediçao/editar.png";
import deleteIcon from "~/assets/icons/ediçao/deletar.png";
import { formatCurrency, fromCentavos, type Centavos } from "~/utils/money";
import { useBrowserQuery } from "./useBrowserQuery";
import styles from "./Transactions.module.css";

export default function TransactionsPage() {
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
  const transactions = useBrowserQuery(["movimentacoes", page], () =>
    buscarMovimentacoes(page),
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
      (!category || String(item.categoria_id) === category)
    );
  });
  const changeMonth = (amount: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));
  return (
    <main className={`${styles.page} ${styles.transactionListPage}`}>
      <section className={`${styles.panel} ${styles.transactionListPanel}`}>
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
              onChange={(e) => setCategory(e.target.value)}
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
          <button
            className={styles.filterPlaceholder}
            disabled
            title="Aguardando integração de tags"
          >
            Tags
          </button>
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
                    {visual && <span className={styles.recurring}> ⇄</span>}
                    {visual && item.id === 2 && (
                      <small className={styles.monthly}>mensal</small>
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
                <button
                  className={`${styles.iconButton} ${styles.pink}`}
                  disabled
                  title="Edição depende de um endpoint disponível"
                  aria-label="Editar indisponível"
                >
                  <img src={editIcon} alt="" />
                </button>
                <button
                  className={`${styles.iconButton} ${styles.green}`}
                  disabled
                  title="Exclusão depende de um endpoint disponível"
                  aria-label="Excluir indisponível"
                >
                  <img src={deleteIcon} alt="" />
                </button>
                {visual && item.id === 3 && (
                  <span className={styles.budgetNotice}>
                    essa categoria atingiu o limite do orçamento
                  </span>
                )}
              </li>
            ))}
          </ul>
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

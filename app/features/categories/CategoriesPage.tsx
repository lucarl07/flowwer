import { Link, useLocation } from "react-router";
import { buscarCategorias, excluirCategoria } from "~/api/categories.api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBrowserQuery } from "~/features/transactions/useBrowserQuery";
import editIcon from "~/assets/icons/ediçao/editar.png";
import deleteIcon from "~/assets/icons/ediçao/deletar.png";
import walletIcon from "~/assets/icons/saldoatual.png";
import incomeIcon from "~/assets/icons/receita.png";
import expenseIcon from "~/assets/icons/despesas.png";
import flowerIcon from "~/assets/images/logoflor2.png";
import styles from "~/features/transactions/Transactions.module.css";

export default function CategoriesPage() {
  const location = useLocation();
  const categories = useBrowserQuery(["categorias"], buscarCategorias);
  const client = useQueryClient();
  const remove = useMutation({
    mutationFn: excluirCategoria,
    onSuccess: () => client.invalidateQueries({ queryKey: ["categorias"] }),
  });
  const visual =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("visual");
  return (
    <main className={`${styles.page} ${styles.categoryListPage}`}>
      <section className={`${styles.panel} ${styles.categoryListPanel}`}>
        {(location.state?.success || remove.isSuccess) && <p role="status">{remove.isSuccess ? "Categoria excluída." : location.state.success}</p>}
        <header className={styles.categoryHeader}>
          <h1>Minhas categorias</h1>
          <Link
            className={styles.primary}
            to={`/categories/create${visual ? "?visual=1" : ""}`}
          >
            + Nova categoria
          </Link>
        </header>
        {categories.isPending ? (
          <p>Carregando categorias…</p>
        ) : categories.isError ? (
          <p role="alert">
            Não foi possível carregar categorias. Verifique a conexão com a API.
          </p>
        ) : !Array.isArray(categories.data) ? (
          <p role="alert">
            A resposta da API de categorias é incompatível com esta tela.
          </p>
        ) : categories.data.length === 0 ? (
          <p>Você ainda não tem categorias.</p>
        ) : (
          <ul className={styles.cards}>
            {categories.data.map((category) => (
              <li
                key={category.id}
                className={styles.categoryCard}
                style={
                  visual && category.cor
                    ? { borderBottom: `5px solid ${category.cor}` }
                    : undefined
                }
              >
                <div className={styles.cardActions}>
                  <button
                    className={`${styles.iconButton} ${styles.green}`}
                    disabled={!visual || remove.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Excluir a categoria "${category.nome}"?`,
                        )
                      )
                        remove.mutate(category.id);
                    }}
                    title={
                      visual
                        ? "Excluir categoria"
                        : "Exclusão depende de integração"
                    }
                    aria-label={
                      visual
                        ? `Excluir ${category.nome}`
                        : "Excluir indisponível"
                    }
                  >
                    <img src={deleteIcon} alt="" />
                  </button>
                  <Link
                    className={`${styles.iconButton} ${styles.pink}`}
                    to={
                      visual ? `/categories/edit/${category.id}?visual=1` : "#"
                    }
                    onClick={(e) => {
                      if (!visual) e.preventDefault();
                    }}
                    aria-disabled={!visual}
                    title={
                      visual
                        ? "Editar categoria"
                        : "Edição depende de integração"
                    }
                    aria-label={
                      visual ? `Editar ${category.nome}` : "Editar indisponível"
                    }
                  >
                    <img src={editIcon} alt="" />
                  </Link>
                </div>
                {visual && category.icone && (
                  <img
                    alt=""
                    src={
                      (
                        {
                          flor: flowerIcon,
                          saldo: walletIcon,
                          receita: incomeIcon,
                          despesa: expenseIcon,
                        } as Record<string, string>
                      )[category.icone] || flowerIcon
                    }
                    style={{ width: 26, height: 26, objectFit: "contain" }}
                  />
                )}
                <strong>{category.nome}</strong>
                {visual && category.total_gasto != null ? (
                  <>
                    <span>
                      {(category.total_gasto / 100).toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                    <span>{category.percentual ?? 0}%</span>
                  </>
                ) : (
                  <span>
                    {category.tipo === "ENTRADA" ? "Receita" : "Despesa"}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {remove.isError && (
          <p role="alert">Não foi possível excluir: {remove.error.message}</p>
        )}
      </section>
    </main>
  );
}

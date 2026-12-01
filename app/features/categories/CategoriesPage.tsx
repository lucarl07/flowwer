import { Link } from "react-router";
import { buscarCategorias } from "~/api/categories.api";
import { useBrowserQuery } from "~/features/transactions/useBrowserQuery";
import editIcon from "~/assets/icons/ediçao/editar.png";
import deleteIcon from "~/assets/icons/ediçao/deletar.png";
import styles from "~/features/transactions/Transactions.module.css";

export default function CategoriesPage() {
  const categories = useBrowserQuery(["categorias"], buscarCategorias);
  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <header className={styles.categoryHeader}>
          <h1>Minhas categorias</h1>
          <Link className={styles.primary} to="/categories/create">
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
              <li key={category.id} className={styles.categoryCard}>
                <div className={styles.cardActions}>
                  <button
                    className={`${styles.iconButton} ${styles.green}`}
                    disabled
                    title="Exclusão depende de um endpoint disponível"
                    aria-label="Excluir indisponível"
                  >
                    <img src={deleteIcon} alt="" />
                  </button>
                  <button
                    className={`${styles.iconButton} ${styles.pink}`}
                    disabled
                    title="Edição depende de um endpoint disponível"
                    aria-label="Editar indisponível"
                  >
                    <img src={editIcon} alt="" />
                  </button>
                </div>
                <strong>{category.nome}</strong>
                <span>{category.tipo === "ganho" ? "Receita" : "Despesa"}</span>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.hint}>
          Edição, exclusão e totais por categoria aguardam integração com a API.
        </p>
      </section>
    </main>
  );
}

import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { criarCategoria } from "~/api/categories.api";
import styles from "~/features/transactions/Transactions.module.css";

export default function SaveCategoriesPage() {
  const visual =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("visual");
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [name, setName] = useState(visual ? "Alimentação" : "");
  const [type, setType] = useState<"gasto" | "ganho">("gasto");
  const save = useMutation({
    mutationFn: criarCategoria,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["categorias"] });
      navigate(`/categories${visual ? "?visual=1" : ""}`);
    },
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length >= 3) save.mutate({ nome: name.trim(), tipo: type });
  }
  if (categoryId)
    return (
      <main className={styles.page}>
        <section className={styles.panel}>
          <h1>Editar categoria</h1>
          <p>A edição depende de um endpoint compatível com a API integrada.</p>
          <Link className={styles.primary} to="/categories">
            Voltar
          </Link>
        </section>
      </main>
    );
  return (
    <main className={`${styles.page} ${styles.categoryFormPage}`}>
      <section className={`${styles.panel} ${styles.categoryForm}`}>
        <div className={styles.preview}>
          <div className={styles.categoryCard}>
            <strong>{name.trim() || "Nome da categoria"}</strong>
            {visual ? (
              <>
                <span>267,00</span>
                <span>35%</span>
              </>
            ) : (
              <span>{type === "gasto" ? "Despesa" : "Receita"}</span>
            )}
          </div>
        </div>
        <form className={styles.categoryFields} onSubmit={submit}>
          <label>
            Nome da categoria
            <input
              required
              minLength={3}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={visual ? styles.previewType : undefined}>
            Tipo
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "gasto" | "ganho")}
            >
              <option value="gasto">Despesa</option>
              <option value="ganho">Receita</option>
            </select>
          </label>
          {save.isError && (
            <p role="alert">Não foi possível salvar: {save.error.message}</p>
          )}
          <div className={styles.actions}>
            <Link
              className={styles.primary}
              to={`/categories${visual ? "?visual=1" : ""}`}
            >
              Cancelar
            </Link>
            <button
              className={styles.secondary}
              disabled={save.isPending || name.trim().length < 3}
            >
              {save.isPending ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

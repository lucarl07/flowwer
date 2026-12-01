import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  atualizarCategoria,
  buscarCategoria,
  criarCategoria,
} from "~/api/categories.api";
import { useBrowserQuery } from "~/features/transactions/useBrowserQuery";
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
  const [type, setType] = useState<"SAIDA" | "ENTRADA">("SAIDA");
  const [color, setColor] = useState("#bcd883");
  const [icon, setIcon] = useState("flor");
  const existing = useBrowserQuery(
    ["categoria", categoryId],
    () => buscarCategoria(Number(categoryId)),
    Boolean(categoryId) && visual,
  );
  useEffect(() => {
    if (existing.data) {
      setName(existing.data.nome);
      setType(existing.data.tipo);
      setColor(existing.data.cor || "#bcd883");
      setIcon(existing.data.icone || "flor");
    }
  }, [existing.data]);
  const save = useMutation({
    mutationFn: (data: {
      nome: string;
      tipo: "ENTRADA" | "SAIDA";
      cor?: string;
      icone?: string;
    }) =>
      categoryId
        ? atualizarCategoria(Number(categoryId), data)
        : criarCategoria(data),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["categorias"] });
      if (categoryId)
        await client.invalidateQueries({ queryKey: ["categoria", categoryId] });
      navigate(`/categories${visual ? "?visual=1" : ""}`, {
        state: {
          success: categoryId
            ? "Categoria atualizada."
            : "Categoria cadastrada.",
        },
      });
    },
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length >= 3)
      save.mutate({
        nome: name.trim(),
        tipo: type,
        ...(visual ? { cor: color, icone: icon } : {}),
      });
  }
  if (categoryId && !visual)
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
  if (categoryId && existing.isPending)
    return (
      <main className={styles.page}>
        <section className={styles.panel}>Carregando categoria…</section>
      </main>
    );
  if (categoryId && existing.isError)
    return (
      <main className={styles.page}>
        <section className={styles.panel} role="alert">
          Não foi possível carregar a categoria.
        </section>
      </main>
    );
  return (
    <main className={`${styles.page} ${styles.categoryFormPage}`}>
      <section className={`${styles.panel} ${styles.categoryForm}`}>
        <div className={styles.preview}>
          <div className={styles.categoryCard}>
            <strong>{name.trim() || "Nome da categoria"}</strong>
            <span>{type === "SAIDA" ? "Despesa" : "Receita"}</span>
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
          <label>
            Tipo
            <select
              aria-label="Tipo"
              value={type}
              onChange={(e) => setType(e.target.value as "SAIDA" | "ENTRADA")}
            >
              <option value="SAIDA">Despesa</option>
              <option value="ENTRADA">Receita</option>
            </select>
          </label>
          {visual && (
            <details>
              <summary>Cor e ícone</summary>
              <label>
                Cor
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </label>
              <label>
                Ícone
                <select
                  aria-label="Ícone"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                >
                  <option value="flor">Flor</option>
                  <option value="saldo">Carteira</option>
                  <option value="receita">Receita</option>
                  <option value="despesa">Despesa</option>
                </select>
              </label>
            </details>
          )}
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

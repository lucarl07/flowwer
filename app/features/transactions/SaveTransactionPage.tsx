import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { buscarCategorias } from "~/api/categories.api";
import { buscarResumoDashboard } from "~/api/dashboard.api";
import balanceIcon from "~/assets/icons/saldoatual.png";
import expenseIcon from "~/assets/icons/despesas.png";
import incomeIcon from "~/assets/icons/receita.png";
import {
  formatCurrency,
  fromCentavos,
  parseCurrency,
  toCentavos,
  type Centavos,
} from "~/utils/money";
import {
  atualizarMovimentacao,
  buscarMovimentacao,
  criarMovimentacao,
  type NovaMovimentacaoDados,
} from "~/api/transactions.api";
import { buscarTags } from "~/api/tags.api";
import { useBrowserQuery } from "./useBrowserQuery";
import styles from "./Transactions.module.css";

export default function SaveTransactionPage() {
  const visual =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("visual");
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const categories = useBrowserQuery(["categorias"], buscarCategorias);
  const dashboard = useBrowserQuery(["dashboard"], buscarResumoDashboard);
  const [description, setDescription] = useState(visual ? "Lanche" : "");
  const [value, setValue] = useState(visual ? "200,00" : "");
  const [type, setType] = useState<"ENTRADA" | "SAIDA">("SAIDA");
  const [date, setDate] = useState(visual ? "2026-06-05" : "");
  const [category, setCategory] = useState(visual ? "1" : "");
  const [validation, setValidation] = useState("");
  const [tag, setTag] = useState("");
  const [repeat, setRepeat] = useState("nenhuma");
  const [repeatEnd, setRepeatEnd] = useState("");
  const tags = useBrowserQuery(["tags"], buscarTags, visual);
  const existing = useBrowserQuery(
    ["movimentacao", transactionId],
    () => buscarMovimentacao(Number(transactionId)),
    visual && Boolean(transactionId),
  );
  useEffect(() => {
    if (existing.data) {
      const item = existing.data;
      setDescription(item.descricao);
      setValue((item.valor / 100).toFixed(2).replace(".", ","));
      setType(item.tipo);
      setDate(item.data_movimentacao.slice(0, 10));
      setCategory(String(item.categoria_id));
      setTag(String(item.tags?.[0]?.id || ""));
      setRepeat(item.repeticao || "nenhuma");
      setRepeatEnd(item.fim_repeticao || "");
    }
  }, [existing.data]);
  const save = useMutation({
    mutationFn: (data: NovaMovimentacaoDados) =>
      transactionId
        ? atualizarMovimentacao(Number(transactionId), data)
        : criarMovimentacao(data),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["movimentacoes"] });
      await client.invalidateQueries({ queryKey: ["dashboard"] });
      await client.invalidateQueries({ queryKey: ["categorias"] });
      if (transactionId)
        await client.invalidateQueries({
          queryKey: ["movimentacao", transactionId],
        });
      navigate(`/transactions${visual ? "?visual=1" : ""}`, {
        state: {
          success: transactionId
            ? "Movimentação atualizada."
            : "Movimentação cadastrada.",
        },
      });
    },
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = parseCurrency(value);
    if (!description.trim()) {
      setValidation("Informe uma descrição.");
      return;
    }
    if (visual && repeat !== "nenhuma" && (!repeatEnd || repeatEnd < date)) {
      setValidation(
        "Informe uma data final igual ou posterior à data da movimentação.",
      );
      return;
    }
    if (
      amount === null ||
      amount <= 0 ||
      !Number.isSafeInteger(toCentavos(amount))
    ) {
      setValidation("Informe um valor válido maior que zero.");
      return;
    }
    setValidation("");
    save.mutate({
      descricao: description.trim(),
      valor: toCentavos(amount),
      tipo: type,
      data_movimentacao: `${date}T00:00:00Z`,
      categoria_id: Number(category),
      ...(visual
        ? {
            tag_ids: tag ? [Number(tag)] : [],
            repeticao: repeat,
            fim_repeticao: repeat === "nenhuma" ? undefined : repeatEnd,
          }
        : {}),
    });
  }
  if (transactionId && !visual)
    return (
      <main className={styles.page}>
        <section className={styles.panel}>
          <h1>Editar movimentação</h1>
          <p>A edição depende de um endpoint compatível com a API integrada.</p>
          <Link className={styles.primary} to="/transactions">
            Voltar
          </Link>
        </section>
      </main>
    );
  if (transactionId && existing.isPending)
    return (
      <main className={styles.page}>
        <section className={styles.panel}>Carregando movimentação…</section>
      </main>
    );
  if (transactionId && existing.isError)
    return (
      <main className={styles.page}>
        <section className={styles.panel} role="alert">
          Não foi possível carregar a movimentação.
        </section>
      </main>
    );
  return (
    <main className={`${styles.page} ${styles.transactionFormPage}`}>
      <div className={styles.stats}>
        {[
          {
            label: "Saldo atual",
            icon: balanceIcon,
            variant: styles.balanceIcon,
            value: dashboard.data?.saldo_atual,
          },
          {
            label: "Despesas",
            icon: expenseIcon,
            variant: styles.expenseIcon,
            value: dashboard.data?.total_despesas,
          },
          {
            label: "Receita",
            icon: incomeIcon,
            variant: styles.incomeIcon,
            value: dashboard.data?.total_receitas,
          },
        ].map((stat) => (
          <div className={styles.stat} key={stat.label}>
            <span className={`${styles.statIcon} ${stat.variant}`}>
              <img src={stat.icon} alt="" />
            </span>
            <div>
              <span>{stat.label}</span>
              <strong>
                {typeof stat.value === "number" && Number.isFinite(stat.value)
                  ? formatCurrency(fromCentavos(stat.value as Centavos))
                      .replace(/R\$\s*/, "")
                      .replace(/\./g, "")
                  : "—"}
              </strong>
            </div>
          </div>
        ))}
      </div>
      <section className={`${styles.panel} ${styles.transactionFormPanel}`}>
        <form
          onSubmit={submit}
          className={`${styles.form} ${visual ? styles.visualForm : ""}`}
        >
          {visual && transactionId && repeat !== "nenhuma" && (
            <p>Alterações afetam apenas esta ocorrência.</p>
          )}
          <label className={styles.half}>
            Descrição
            <input
              required
              maxLength={255}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label className={styles.half}>
            Valor
            <input
              required
              inputMode="decimal"
              placeholder="0,00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </label>
          <label className={styles.third}>
            Tipo
            <select
              aria-label="Tipo"
              value={type}
              onChange={(e) => {
                setType(e.target.value as "ENTRADA" | "SAIDA");
                setCategory("");
              }}
            >
              <option value="ENTRADA">Saída</option>
              <option value="SAIDA">Entrada</option>
            </select>
          </label>
          <label className={styles.third}>
            Repetir
            <select
              aria-label="Repetir"
              disabled={!visual}
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              title={
                visual
                  ? "Repetição na demonstração"
                  : "Aguardando integração com recorrências"
              }
            >
              <option value="nenhuma">
                {visual ? "Não repetir" : "Indisponível"}
              </option>
              <option value="mensal">Mensal</option>
              <option value="semanal">Semanal</option>
              <option value="anual">Anual</option>
            </select>
          </label>
          <label className={styles.third}>
            Data
            <input
              required
              type="date"
              aria-label="Data"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {visual && (
              <span className={styles.visualDate} aria-hidden="true">
                {date ? `${date.slice(8, 10)}/${date.slice(5, 7)}` : ""}
              </span>
            )}
          </label>
          {visual && repeat !== "nenhuma" && (
            <label className={styles.half}>
              Repetir até
              <input
                type="date"
                required
                min={date}
                value={repeatEnd}
                onChange={(e) => setRepeatEnd(e.target.value)}
              />
            </label>
          )}
          <label className={styles.half}>
            Categoria
            <select
              aria-label="Categoria"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Selecione</option>
              {(Array.isArray(categories.data) ? categories.data : [])
                .filter((c) => c.tipo === type)
                .map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.nome}
                  </option>
                ))}
            </select>
          </label>
          <label className={styles.half}>
            Tag
            <select
              aria-label="Tag"
              disabled={!visual}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              title={
                visual ? "Tag da demonstração" : "Aguardando integração de tags"
              }
            >
              <option value="">{visual ? "Sem tag" : "Indisponível"}</option>
              {visual &&
                tags.data?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
            </select>
          </label>
          {categories.isError && (
            <p role="alert">Não foi possível carregar categorias.</p>
          )}
          {validation && <p role="alert">{validation}</p>}
          {save.isError && (
            <p role="alert">Não foi possível salvar: {save.error.message}</p>
          )}
          <div className={styles.actions}>
            <Link
              className={styles.primary}
              to={`/transactions${visual ? "?visual=1" : ""}`}
            >
              Cancelar
            </Link>
            <button
              className={styles.secondary}
              disabled={save.isPending || categories.isError}
            >
              {save.isPending ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

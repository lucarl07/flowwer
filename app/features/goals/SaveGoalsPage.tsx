import { useEffect, useState } from "react";
import { formatMoney, parseMoney, type Goal } from "./utils/Goal";
import targetIcon from "~/assets/icons/barrafixa/metas.png";
import styles from "./SaveGoalsPage.module.css";
import buttons from "./Buttons.module.css";

type Props = {
  isOpen: boolean;
  goal: Goal | null;
  onClose: () => void;
  onSave: (data: Omit<Goal, "id">, id?: string) => void;
};

export default function SaveGoalsPage({
  isOpen,
  goal,
  onClose,
  onSave,
}: Props) {
  const isEditing = goal !== null;

  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("");
  const [contribution, setContribution] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setName(goal?.name ?? "");
    setTarget(goal ? formatMoney(goal.target) : "");
    setCurrent(goal ? formatMoney(goal.current) : formatMoney(0));
    setContribution("");
    setError("");
  }, [isOpen, goal]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleAddContribution() {
    const value = parseMoney(contribution);
    if (value <= 0) {
      setError("Informe um valor de aporte maior que zero.");
      return;
    }
    setCurrent(formatMoney(parseMoney(current) + value));
    setContribution("");
    setError("");
  }

  function handleSave() {
    const targetValue = parseMoney(target);
    if (!name.trim()) return setError("Dê um nome para a meta.");
    if (targetValue <= 0)
      return setError("Informe quanto você planeja juntar.");

    onSave(
      { name: name.trim(), target: targetValue, current: parseMoney(current) },
      goal?.id,
    );
  }

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? "Editar meta" : "Nova meta"}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className={styles.fields}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Nome da meta</span>
            <input
              className={styles.fieldInput}
              type="text"
              value={name}
              placeholder="Alimentação"
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Meta</span>
            <input
              className={styles.fieldInput}
              type="text"
              inputMode="decimal"
              value={target}
              placeholder="Quanto você planeja juntar"
              onChange={(e) => setTarget(e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Valor atual</span>
            <input
              className={`${styles.fieldInput} ${styles.strong}`}
              type="text"
              inputMode="decimal"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
        </div>

        <div className={styles.contribution}>
          <img className={styles.contributionIcon} src={targetIcon} alt="" />
          <div className={styles.contributionText}>
            <strong>Adicionar Aporte</strong>
            <span>Guarde um novo valor para sua meta</span>
          </div>
          <input
            className={styles.contributionInput}
            type="text"
            inputMode="decimal"
            value={contribution}
            placeholder="100,00"
            aria-label="Valor do aporte"
            onChange={(e) => setContribution(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddContribution()}
          />
          <button
            type="button"
            className={`${buttons.pill} ${buttons.pink}`}
            onClick={handleAddContribution}
          >
            + Adicionar
          </button>
        </div>

        <p className={styles.error} role="alert">
          {error}
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${buttons.pill} ${buttons.pink}`}
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={`${buttons.pill} ${buttons.dark}`}
            onClick={handleSave}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

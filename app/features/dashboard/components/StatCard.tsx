import { formatCurrency } from "~/utils/money";
import $styles from "./StatCard.module.css";

export type StatCardVariant = "balance" | "expense" | "income";

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  variant: StatCardVariant;
}

export default function StatCard({
  label,
  value,
  icon,
  variant,
}: StatCardProps) {
  return (
    <article className={$styles.card}>
      <div className={`${$styles.iconCircle} ${$styles[variant]}`}>
        <img src={icon} alt="" className={$styles.icon} />
      </div>
      <div className={$styles.info}>
        <span className={$styles.label}>{label}</span>
        <strong className={$styles.value}>{formatCurrency(value)}</strong>
      </div>
    </article>
  );
}

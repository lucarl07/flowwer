import $styles from "./GoalProgress.module.css";

interface GoalProgressProps {
  name: string;
  current: number;
  target: number;
}

const formatMoney = (n: number) =>
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function GoalProgress({
  name,
  current,
  target,
}: GoalProgressProps) {
  const percent = Math.min(100, Math.max(0, (current / target) * 100));

  return (
    <div className={$styles.row}>
      <span className={$styles.name}>{name}</span>
      <div
        className={$styles.track}
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={$styles.fill} style={{ width: `${percent}%` }} />
      </div>
      <span className={$styles.amount}>
        {formatMoney(current)}/{formatMoney(target)}
      </span>
    </div>
  );
}

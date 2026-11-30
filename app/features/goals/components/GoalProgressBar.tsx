import styles from "./GoalProgressBar.module.css";

type Props = { current: number; target: number };

export default function GoalProgressBar({ current, target }: Props) {
  const percent =
    target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0;

  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}

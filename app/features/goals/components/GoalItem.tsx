import GoalProgressBar from "./GoalProgressBar";
import { formatMoney, type Goal } from "../utils/Goal";
import pencilIcon from "~/assets/icons/ediçao/editar.png";
import trashIcon from "~/assets/icons/ediçao/deletar.png";
import styles from "./GoalItem.module.css";
import buttons from "../Buttons.module.css";
import { formatCurrency, toReais } from "~/utils/money";

type Props = {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
};

export default function GoalItem({ goal, onEdit, onDelete }: Props) {
  return (
    <li className={styles.item}>
      <span className={styles.name}>{goal.name}</span>

      <GoalProgressBar current={goal.current} target={goal.target} />

      <span className={styles.values}>
        {formatCurrency(toReais(goal.current))} / {formatMoney(toReais(goal.target))}
      </span>

      <button
        type="button"
        className={`${buttons.round} ${buttons.pink}`}
        onClick={() => onEdit(goal)}
        aria-label={`Editar meta ${goal.name}`}
      >
        <img src={pencilIcon} alt="" />
      </button>

      <button
        type="button"
        className={`${buttons.round} ${buttons.dark}`}
        onClick={() => onDelete(goal)}
        aria-label={`Excluir meta ${goal.name}`}
      >
        <img src={trashIcon} alt="" />
      </button>
    </li>
  );
}

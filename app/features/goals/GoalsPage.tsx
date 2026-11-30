import { useState } from "react";
import GoalItem from "./GoalItem";
import SaveGoalsPage from "./SaveGoalsPage";
import type { Goal } from "./Goal";
import styles from "./GoalsPage.module.css";
import buttons from "./Buttons.module.css";

// Dados de exemplo — o João pode trocar pela fonte real
const INITIAL_GOALS: Goal[] = [
  { id: "1", name: "Viagem", target: 900, current: 100 },
  { id: "2", name: "Reserva de emergência", target: 5000, current: 1250 },
  { id: "3", name: "Notebook novo", target: 4200, current: 3000 },
];

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  function openCreate() {
    setEditingGoal(null);
    setModalOpen(true);
  }

  function openEdit(goal: Goal) {
    setEditingGoal(goal);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingGoal(null);
  }

  function handleSave(data: Omit<Goal, "id">, id?: string) {
    if (id) {
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, ...data } : g)),
      );
    } else {
      setGoals((prev) => [...prev, { id: crypto.randomUUID(), ...data }]);
    }
    closeModal();
  }

  function handleDelete(goal: Goal) {
    if (window.confirm(`Excluir a meta "${goal.name}"?`)) {
      setGoals((prev) => prev.filter((g) => g.id !== goal.id));
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1>Minhas metas</h1>
          <button
            type="button"
            className={`${buttons.pill} ${buttons.pink}`}
            onClick={openCreate}
          >
            + Nova meta
          </button>
        </header>

        {goals.length > 0 ? (
          <ul className={styles.list}>
            {goals.map((goal) => (
              <GoalItem
                key={goal.id}
                goal={goal}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>
            Você ainda não tem metas. Clique em “+ Nova meta” para começar.
          </p>
        )}
      </section>

      <SaveGoalsPage
        isOpen={modalOpen}
        goal={editingGoal}
        onClose={closeModal}
        onSave={handleSave}
      />
    </main>
  );
}

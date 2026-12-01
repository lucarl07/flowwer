import $flowerTopRight from "~/assets/images/flor.png";
import $logoFlowwerPink from "~/assets/images/logo.png";

import $iconBalance from "~/assets/icons/saldoatual.png";
import $iconExpense from "~/assets/icons/despesas.png";
import $iconIncome from "~/assets/icons/receita.png";

import Panel from "./components/Panel";
import StatCard from "./components/StatCard";
import LineChart from "./components/LineChart";
import DonutChart from "./components/DonutChart";
import GoalProgress from "./components/GoalProgress";

import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react";
import { format, parse } from "date-fns";
import { ptBR } from "date-fns/locale";

import { fromCentavos, type Centavos } from "~/utils/money";
import { buscarSaldo, buscarEvolucaoSaldo } from "~/api/transactions.api";
import $styles from "./DashboardPage.module.css";

// TODO: substituir pelos dados reais (API/loader)
const userName = "Usuário";

const spendingByCategory = [
  { name: "Alimentação", value: 5, color: "#ffb3b3" },
  { name: "Transporte", value: 5, color: "#b9dc85" },
  { name: "Moradia", value: 3, color: "#0e2f1e" },
  { name: "Lazer", value: 1, color: "#0b596b" },
];

const goals = [{ id: 1, name: "Viagem", current: 100, target: 900 }];

export default function DashboardPage() {
  const { data } = useQuery({
    queryKey: ['saldos'],
    queryFn: async () => buscarSaldo()
  })

  const { data: evolucao } = useQuery({
    queryKey: ["evolucao-saldo", 6],
    queryFn: () => buscarEvolucaoSaldo(6),
  });

  const BRLData = {
    saldo: fromCentavos(data ? data.saldo : 0 as Centavos),
    totalSaidas: fromCentavos(data ? data.totalSaidas : 0 as Centavos),
    totalEntradas: fromCentavos(data ? data.totalEntradas : 0 as Centavos),
  }

  const { monthLabels, monthlySeries } = useMemo(() => {
    const meses = evolucao ?? [];
    const emReais = (centavos: number) => centavos / 100;

    return {
      monthLabels: meses.map(
        (m) => `${format(parse(m.mes, "yyyy-MM", new Date()), "MMM", { locale: ptBR })}.`
      ),
      monthlySeries: [
        { name: "Saldo", color: "#ffb3b3", values: meses.map((m) => emReais(m.saldo)) },
        { name: "Despesa", color: "#b9dc85", values: meses.map((m) => emReais(m.despesa)) },
        { name: "Receita", color: "#0e2f1e", values: meses.map((m) => emReais(m.receita)) },
      ],
    };
  }, [evolucao]);

  return (
    <main className={$styles.page}>
      <img
        src={$flowerTopRight}
        alt=""
        aria-hidden
        className={$styles.flowerTopRight}
      />

      <header className={$styles.header}>
        <h1 className={$styles.greeting}>Olá, {userName}!</h1>
        <p className={$styles.subtitle}>
          Aqui está um pequeno resumo das suas despesas desse mês...
        </p>
      </header>

      <div className={$styles.stats}>
        <StatCard
          label="Saldo atual"
          value={BRLData.saldo}
          icon={$iconBalance}
          variant="balance"
        />
        <StatCard
          label="Despesas"
          value={BRLData.totalSaidas} 
          icon={$iconExpense}
          variant="expense"
        />
        <StatCard
          label="Receita"
          value={BRLData.totalEntradas} 
          icon={$iconIncome}
          variant="income"
        />
      </div>

      <div className={$styles.row}>
        <Panel>
          <LineChart labels={monthLabels} series={monthlySeries} />
        </Panel>
        <Panel title="Gastos por categoria">
          <DonutChart data={spendingByCategory} />
        </Panel>
      </div>

      <div className={$styles.row}>
        <Panel title="Minhas metas">
          {goals.map((g) => (
            <GoalProgress
              key={g.id}
              name={g.name}
              current={g.current}
              target={g.target}
            />
          ))}
        </Panel>
        <img src={$logoFlowwerPink} alt="Flowwer" className={$styles.logo} />
      </div>
    </main>
  );
}

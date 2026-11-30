import type { ReactNode } from "react";

import $styles from "./Panel.module.css";

interface PanelProps {
  title?: string;
  className?: string;
  children: ReactNode;
}

export default function Panel({ title, className = "", children }: PanelProps) {
  return (
    <section className={`${$styles.panel} ${className}`}>
      {title && <h2 className={$styles.title}>{title}</h2>}
      {children}
    </section>
  );
}

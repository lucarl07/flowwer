import { NavLink, Outlet, useLocation } from "react-router";
import logo from "~/assets/images/logoflor2.png";
import flower from "~/assets/images/flores.png";
import home from "~/assets/icons/barrafixa/home.png";
import transactions from "~/assets/icons/barrafixa/movimentacoes.png";
import categories from "~/assets/icons/barrafixa/categorias.png";
import goals from "~/assets/icons/barrafixa/metas.png";
import styles from "./FinanceLayout.module.css";

export default function FinanceLayout() {
  const { pathname, search } = useLocation();
  const visual =
    import.meta.env.DEV && new URLSearchParams(search).has("visual");
  const offset =
    pathname === "/categories/create" ||
    pathname.startsWith("/categories/edit/")
      ? styles.categoryFormFrame
      : pathname === "/categories" ||
          pathname.startsWith("/transactions/create") ||
          pathname.startsWith("/transactions/edit/")
        ? styles.formFrame
        : "";
  const links = [
    { to: "/dashboard", label: "Início", icon: home },
    { to: "/transactions", label: "Movimentações", icon: transactions },
    { to: "/categories", label: "Categorias", icon: categories },
    { label: "Tags", glyph: "#" },
    { label: "Orçamento", glyph: "∿" },
    { to: "/goals", label: "Metas", icon: goals },
  ];
  return (
    <div className={`${styles.frame} ${offset}`}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <img className={styles.flower} src={flower} alt="" />
          <img className={styles.logo} src={logo} alt="Flowwer" />
          <nav className={styles.nav} aria-label="Navegação principal">
            {links.map((link) =>
              link.to ? (
                <NavLink
                  key={link.label}
                  to={`${link.to}${visual && (link.to === "/transactions" || link.to === "/categories") ? "?visual=1" : ""}`}
                  className={({ isActive }) =>
                    `${styles.link} ${isActive ? styles.active : ""}`
                  }
                >
                  <img src={link.icon} alt="" />
                  <span>{link.label}</span>
                </NavLink>
              ) : (
                <span
                  key={link.label}
                  className={`${styles.link} ${styles.unavailable}`}
                  title="Disponível quando a página estiver pronta"
                >
                  <b aria-hidden="true">{link.glyph}</b>
                  <span>{link.label}</span>
                </span>
              ),
            )}
          </nav>
        </aside>
        <Outlet />
      </div>
    </div>
  );
}

import { Outlet, useLocation } from "react-router";
import FinanceLayout from "~/features/transactions/FinanceLayout";

import $logo from "~/assets/images/logo.png";
import $logoflor2 from "~/assets/images/logoflor2.png";

import PageLink from "~/components/PageLink";

export default function DomainLayout() {
  const { pathname } = useLocation();
  if (/^\/(transactions|categories)(\/|$)/.test(pathname)) return <FinanceLayout />;
  return (
    <div className="
      flex flex-col-reverse min-h-screen gap-10 
      sm:flex-row 
    ">
      {/* ==== Seção mutável (direita/inferior) ==== */}
      <section className="
        flex bg-beige px-10 pb-4 pt-10 scalloped-mask [--sc-t:24px]
        sm:sticky sm:flex-col sm:top-0 sm:h-screen sm:w-64 sm:py-0 sm:ps-4 sm:pe-10 sm:[--sc-t:0px] sm:[--sc-r:24px]
        sm:bg-(image:--img-flores) sm:bg-no-repeat sm:bg-position-[right_-60px_bottom_-120px] sm:bg-size-[250%_auto] 
      ">
        {/* ==== Wrapper de filtros para a imagem de background ==== */}
        <div className="
          hidden absolute inset-0 backdrop-sepia-35 bg-beige/65 scalloped-r
          sm:block
        "></div>

        {/* ==== Logo alternativa ==== */}
        <img 
          src={$logoflor2} 
          alt="Logo verde do Flowwer"
          className="
            relative hidden 
            sm:inline-block sm:m-5 sm:bg-clip-content sm:pe-4 
          "
        />

        {/* ==== Navegação ==== */}
        <nav className=" 
          relative inline-flex justify-around w-full 
          sm:flex sm:flex-col sm:items-stretch sm:gap-5.25 
        "> 
          <PageLink.Root to="/dashboard">
            <PageLink.Icon page="dashboard" />
            <PageLink.Label value="Início" hideOnMobile />
          </PageLink.Root>
          <PageLink.Root to="/transactions">
            <PageLink.Icon page="transactions" />
            <PageLink.Label value="Movimentações" hideOnMobile />
          </PageLink.Root>
          <PageLink.Root to="/categories">
            <PageLink.Icon page="categories" />
            <PageLink.Label value="Categorias" hideOnMobile />
          </PageLink.Root>
          <PageLink.Root to="/goals">
            <PageLink.Icon page="goals" />
            <PageLink.Label value="Metas" hideOnMobile />
          </PageLink.Root>
        </nav>
      </section>

      {/* ==== Conteúdo da página atual ==== */}
      <Outlet />

      {/* ==== Cabeçalho do mobile ==== */}
      <header className="
        fixed flex z-10 top-0 pb-6 bg-beige w-full scalloped-b
        sm:hidden
      ">
        <img 
          src={$logo} 
          alt="Logo do Flowwer"
          className="w-36 my-3 ms-4 object-contain"
        />
      </header>
    </div>
  )
}


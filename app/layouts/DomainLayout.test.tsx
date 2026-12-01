import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import DomainLayout from "./DomainLayout";

describe("DomainLayout", () => {
  it.each(["/categories", "/transactions"])(
    "renders the shared navigation on %s",
    (path) => {
      render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route element={<DomainLayout />}>
              <Route path="*" element={<p>Conteúdo da página</p>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );

      const navigation = screen.getByRole("navigation");
      expect(within(navigation).getAllByRole("link")).toHaveLength(4);
      expect(
        within(navigation).getByRole("link", { name: /Categorias/ }),
      ).toHaveAttribute("href", "/categories");
      expect(
        within(navigation).getByRole("link", { name: /Movimentações/ }),
      ).toHaveAttribute("href", "/transactions");
      expect(screen.getByText("Conteúdo da página")).toBeInTheDocument();
    },
  );
});

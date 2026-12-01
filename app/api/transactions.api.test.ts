import { describe, expect, it, vi } from "vitest";
import { apiFetch } from "./fetch";
import { excluirMovimentacao } from "./transactions.api";

vi.mock("./fetch", () => ({ apiFetch: vi.fn() }));

describe("excluirMovimentacao", () => {
  it("retorna a requisição DELETE e propaga o resultado", async () => {
    vi.mocked(apiFetch).mockResolvedValue(undefined);

    await expect(excluirMovimentacao(42)).resolves.toBeUndefined();
    expect(apiFetch).toHaveBeenCalledWith("/movimentacoes/42", {
      method: "DELETE",
    });
  });
});

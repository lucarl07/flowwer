import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./fetch";

describe("isolamento da pré-visualização", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("não envia token e identifica requisições da pré-visualização", async () => {
    window.history.replaceState({}, "", "/transactions?visual=1");
    localStorage.setItem("flowwer_token", "token-ficticio-de-teste");
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => [] });
    vi.stubGlobal("fetch", fetchMock);
    await apiFetch("/categorias");
    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers["X-Flowwer-Visual-Preview"]).toBe("1");
    expect(headers.Authorization).toBeUndefined();
  });

  it("mantém o envio do token na integração normal", async () => {
    localStorage.setItem("flowwer_token", "token-ficticio-de-teste");
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => [] });
    vi.stubGlobal("fetch", fetchMock);
    await apiFetch("/categorias");
    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers.Authorization).toBe("Bearer token-ficticio-de-teste");
    expect(headers["X-Flowwer-Visual-Preview"]).toBeUndefined();
  });
});

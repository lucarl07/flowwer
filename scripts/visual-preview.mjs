// Servidor local descartável para comparar as telas. Nunca conecta ao banco real.
import http from "node:http";

let categories = [1, 2, 3].map((id) => ({
  id,
  nome: "Alimentação",
  tipo: "gasto",
}));
let transactions = [1, 2, 3, 4].map((id) => ({
  id,
  categoria_id: 1,
  tipo: id === 2 ? "ganho" : "gasto",
  descricao: "Descrição",
  valor: 50000,
  data_movimentacao: "2026-11-05T00:00:00Z",
  categoria: { nome: "categoria" },
  tags: [{ id: 1, nome: "tag" }],
}));
const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "content-type, x-flowwer-visual-preview",
    );
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }
  if (req.headers["x-flowwer-visual-preview"] !== "1") {
    res.writeHead(403, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Pré-visualização disponível apenas com ?visual=1",
      }),
    );
    return;
  }
  const path = new URL(req.url, "http://localhost").pathname;
  let result;
  if (req.method === "GET" && path === "/categorias") result = categories;
  else if (req.method === "GET" && path === "/movimentacoes")
    result = transactions;
  else if (req.method === "GET" && path === "/dashboard")
    result = {
      saldo_atual: 75000,
      total_despesas: 75000,
      total_receitas: 155000,
    };
  else if (
    req.method === "POST" &&
    ["/categorias", "/movimentacoes"].includes(path)
  ) {
    let body = "";
    for await (const chunk of req) body += chunk;
    try {
      const data = JSON.parse(body);
      if (path === "/categorias") {
        result = {
          ...data,
          id: Math.max(0, ...categories.map((x) => x.id)) + 1,
        };
        categories.push(result);
      } else {
        result = {
          ...data,
          id: Math.max(0, ...transactions.map((x) => x.id)) + 1,
        };
        transactions.push(result);
      }
      res.statusCode = 201;
    } catch {
      res.statusCode = 400;
      result = { message: "Dados inválidos" };
    }
  } else {
    res.statusCode = 404;
    result = { message: "Operação indisponível na pré-visualização" };
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(result));
});
server.on("error", (error) => {
  console.error("Pré-visualização não iniciada:", error.message);
  process.exitCode = 1;
});
server.listen(8080, "localhost", () =>
  console.log(
    "PRÉ-VISUALIZAÇÃO: dados fictícios em memória em http://localhost:8080; não conecta ao banco. Encerre com Ctrl+C.",
  ),
);

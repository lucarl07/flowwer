// Demonstração local isolada: o arquivo de dados nunca é usado pela aplicação em produção.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir =
  process.env.FLOWWER_DEMO_DIR ||
  path.join(process.env.LOCALAPPDATA || os.tmpdir(), "flowwer-demonstracao");
const file = path.join(dir, "dados.json");
fs.mkdirSync(dir, { recursive: true });
const initial = () => ({
  categorias: [
    {
      id: 1,
      nome: "Alimentação",
      tipo: "gasto",
      cor: "#bcd883",
      icone: "flor",
    },
    { id: 2, nome: "Salário", tipo: "ganho", cor: "#ffb3b3", icone: "flor" },
    { id: 3, nome: "Lazer", tipo: "gasto", cor: "#bcd883", icone: "flor" },
  ],
  movimentacoes: [1, 2, 3, 4].map((id) => ({
    id,
    categoria_id: id === 2 ? 2 : 1,
    tipo: id === 2 ? "ganho" : "gasto",
    descricao: "Descrição",
    valor: 50000,
    data_movimentacao: "2026-11-05T00:00:00Z",
    tags: [{ id: 1, nome: "tag" }],
  })),
  tags: [
    { id: 1, nome: "shopping" },
    { id: 2, nome: "tag" },
  ],
});
let state = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, "utf8"))
  : initial();
function save() {
  const temporaryFile = `${file}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(state, null, 2));
  fs.renameSync(temporaryFile, file);
}
if (!fs.existsSync(file)) save();
const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "content-type, x-flowwer-visual-preview",
    );
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS",
    );
  }
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.headers["x-flowwer-visual-preview"] !== "1") {
    res.writeHead(403);
    return res.end();
  }
  const url = new URL(req.url, "http://localhost");
  const [resource, rawId] = url.pathname.split("/").filter(Boolean);
  const collection = state[resource];
  const id = Number(rawId);
  let result;
  if (resource === "dashboard" && req.method === "GET") {
    const receitas = state.movimentacoes
      .filter((x) => x.tipo === "ganho")
      .reduce((a, x) => a + x.valor, 0);
    const despesas = state.movimentacoes
      .filter((x) => x.tipo === "gasto")
      .reduce((a, x) => a + x.valor, 0);
    result = {
      saldo_atual: receitas - despesas,
      total_receitas: receitas,
      total_despesas: despesas,
    };
  } else if (!Array.isArray(collection)) {
    res.statusCode = 404;
    result = { message: "Recurso inexistente." };
  } else if (resource === "categorias" && req.method === "GET" && !rawId) {
    const total = state.movimentacoes
      .filter((m) => m.tipo === "gasto")
      .reduce((sum, m) => sum + m.valor, 0);
    result = collection.map((c) => {
      const gasto = state.movimentacoes
        .filter((m) => m.tipo === "gasto" && m.categoria_id === c.id)
        .reduce((sum, m) => sum + m.valor, 0);
      return {
        ...c,
        total_gasto: gasto,
        percentual: total ? Math.round((gasto * 100) / total) : 0,
      };
    });
  } else if (req.method === "GET" && !rawId) {
    const filtered =
      resource === "movimentacoes"
        ? collection.filter(
            (m) =>
              (!url.searchParams.get("mes") ||
                m.data_movimentacao.startsWith(url.searchParams.get("mes"))) &&
              (!url.searchParams.get("categoria") ||
                String(m.categoria_id) === url.searchParams.get("categoria")) &&
              (!url.searchParams.get("tag") ||
                m.tags?.some(
                  (t) => String(t.id) === url.searchParams.get("tag"),
                )) &&
              (!url.searchParams.get("busca") ||
                m.descricao
                  .toLocaleLowerCase("pt-BR")
                  .includes(
                    url.searchParams.get("busca").toLocaleLowerCase("pt-BR"),
                  )),
          )
        : collection;
    result =
      resource === "movimentacoes"
        ? filtered.slice(
            (Math.max(1, Number(url.searchParams.get("page")) || 1) - 1) * 10,
            Math.max(1, Number(url.searchParams.get("page")) || 1) * 10,
          )
        : collection;
  } else if (req.method === "GET" && rawId) {
    result = collection.find((x) => x.id === id);
    if (!result) {
      res.statusCode = 404;
      result = { message: "Registro não encontrado." };
    }
  } else if (req.method === "DELETE" && rawId) {
    const index = collection.findIndex((x) => x.id === id);
    if (index < 0) {
      res.statusCode = 404;
      result = { message: "Registro não encontrado." };
    } else if (
      resource === "categorias" &&
      state.movimentacoes.some((x) => x.categoria_id === id)
    ) {
      res.statusCode = 409;
      result = { message: "Esta categoria possui movimentações vinculadas." };
    } else {
      const before = structuredClone(state);
      try {
        collection.splice(index, 1);
        save();
        res.writeHead(204);
        return res.end();
      } catch {
        state = before;
        res.statusCode = 500;
        result = { message: "Não foi possível gravar a demonstração." };
      }
    }
  } else if (["POST", "PUT"].includes(req.method)) {
    let body = "";
    for await (const chunk of req) body += chunk;
    const before = structuredClone(state);
    try {
      const data = JSON.parse(body);
      if (
        resource === "categorias" &&
        (typeof data.nome !== "string" ||
          data.nome.trim().length < 3 ||
          !["gasto", "ganho"].includes(data.tipo))
      )
        throw new Error("Categoria inválida.");
      if (
        resource === "categorias" &&
        req.method === "PUT" &&
        state.movimentacoes.some(
          (m) => m.categoria_id === id && m.tipo !== data.tipo,
        )
      )
        throw new Error("A categoria possui movimentações de outro tipo.");
      if (resource === "movimentacoes") {
        const categoria = state.categorias.find(
          (c) => c.id === data.categoria_id,
        );
        if (
          !categoria ||
          categoria.tipo !== data.tipo ||
          typeof data.descricao !== "string" ||
          !data.descricao.trim() ||
          !Number.isSafeInteger(data.valor) ||
          data.valor <= 0 ||
          !Number.isFinite(new Date(data.data_movimentacao).valueOf()) ||
          (data.tag_ids &&
            (!Array.isArray(data.tag_ids) ||
              data.tag_ids.some((id) => !state.tags.some((t) => t.id === id))))
        )
          throw new Error("Movimentação inválida.");
      }
      const extras = [];
      if (
        resource === "movimentacoes" &&
        req.method === "POST" &&
        data.repeticao &&
        data.repeticao !== "nenhuma"
      ) {
        if (
          !/^(semanal|mensal|anual)$/.test(data.repeticao) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(data.fim_repeticao || "")
        )
          throw new Error("Período inválido");
        const start = new Date(data.data_movimentacao);
        const end = new Date(`${data.fim_repeticao}T23:59:59Z`);
        if (
          !Number.isFinite(start.valueOf()) ||
          !Number.isFinite(end.valueOf()) ||
          end < start
        )
          throw new Error("Período inválido");
        for (let n = 1; ; n++) {
          let next;
          if (data.repeticao === "semanal")
            next = new Date(start.valueOf() + n * 7 * 86400000);
          else {
            const months = data.repeticao === "anual" ? n * 12 : n;
            const first = new Date(
              Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + months, 1),
            );
            const last = new Date(
              Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
            ).getUTCDate();
            first.setUTCDate(Math.min(start.getUTCDate(), last));
            next = first;
          }
          if (next > end) break;
          if (n > 240)
            throw new Error("A demonstração aceita até 241 ocorrências.");
          extras.push(next.toISOString());
        }
      }
      const index = collection.findIndex((x) => x.id === id);
      if (req.method === "PUT" && index < 0) {
        res.statusCode = 404;
        result = { message: "Registro não encontrado." };
      } else {
        result = {
          ...(index >= 0 && req.method === "PUT" ? collection[index] : {}),
          ...data,
          id:
            req.method === "PUT"
              ? id
              : Math.max(0, ...collection.map((x) => x.id)) + 1,
        };
        if (resource === "movimentacoes" && Array.isArray(data.tag_ids))
          result.tags = state.tags.filter((t) => data.tag_ids.includes(t.id));
        if (req.method === "PUT") collection[index] = result;
        else {
          collection.push(result);
          if (resource === "movimentacoes")
            for (const [index, date] of extras.entries())
              collection.push({
                ...result,
                id: result.id + index + 1,
                data_movimentacao: date,
              });
          res.statusCode = 201;
        }
        save();
      }
    } catch (error) {
      state = before;
      res.statusCode = 400;
      result = { message: error.message || "Dados inválidos." };
    }
  } else {
    res.statusCode = 405;
    result = { message: "Operação indisponível." };
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(result));
});
server.on("error", (error) => {
  console.error("Demonstração não iniciada:", error.message);
  process.exitCode = 1;
});
server.listen(Number(process.env.FLOWWER_DEMO_PORT ?? 8080), "localhost", () =>
  console.log(
    `DEMONSTRAÇÃO ISOLADA: porta ${server.address().port}; dados fictícios persistidos em ${file}. Não conecta ao banco. Ctrl+C encerra.`,
  ),
);

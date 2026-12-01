import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, unlinkSync, rmdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";

async function start(dir) {
  const child = spawn(process.execPath, ["scripts/visual-preview.mjs"], {
    env: { ...process.env, FLOWWER_DEMO_DIR: dir, FLOWWER_DEMO_PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  const port = await new Promise((resolve, reject) => {
    child.stdout.on("data", (chunk) => {
      output += chunk;
      const match = output.match(/porta (\d+);/);
      if (match) resolve(Number(match[1]));
    });
    child.on("error", reject);
    child.on("exit", (code) =>
      reject(new Error(`Servidor terminou antes de iniciar: ${code}`)),
    );
  });
  return { child, url: `http://localhost:${port}` };
}
async function stop(child) {
  child.kill();
  await once(child, "exit");
}
const headers = {
  "X-Flowwer-Visual-Preview": "1",
  "Content-Type": "application/json",
};
async function request(url, endpoint, method = "GET", body) {
  return fetch(url + endpoint, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

test("demonstração persiste e executa CRUD e recorrência apenas no arquivo isolado", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "flowwer-demo-test-"));
  let server;
  try {
    server = await start(dir);
    assert.equal((await fetch(server.url + "/categorias")).status, 403);
    let r = await request(server.url, "/categorias", "POST", {
      nome: "Categoria teste",
      tipo: "gasto",
      cor: "#bcd883",
      icone: "flor",
    });
    assert.equal(r.status, 201);
    let category = await r.json();
    await stop(server.child);
    server = await start(dir);
    assert(
      (await (await request(server.url, "/categorias")).json()).some(
        (x) => x.id === category.id,
      ),
    );
    r = await request(server.url, `/categorias/${category.id}`, "PUT", {
      ...category,
      nome: "Categoria alterada",
    });
    assert.equal(r.status, 200);
    const data = {
      categoria_id: category.id,
      tipo: "gasto",
      descricao: "Teste isolado",
      valor: 1234,
      data_movimentacao: "2026-01-31T00:00:00Z",
      repeticao: "mensal",
      fim_repeticao: "2026-03-31",
      tag_ids: [1],
    };
    r = await request(server.url, "/movimentacoes", "POST", data);
    assert.equal(r.status, 201);
    const items = [];
    for (const mes of ["2026-01", "2026-02", "2026-03"])
      items.push(
        ...(await (
          await request(server.url, `/movimentacoes?mes=${mes}&busca=Teste`)
        ).json()),
      );
    assert.deepEqual(
      items.map((x) => x.data_movimentacao.slice(0, 10)),
      ["2026-01-31", "2026-02-28", "2026-03-31"],
    );
    assert.equal(
      (await request(server.url, `/categorias/${category.id}`, "DELETE"))
        .status,
      409,
    );
    assert.equal(
      (
        await request(server.url, `/movimentacoes/${items[0].id}`, "PUT", {
          ...data,
          descricao: "Alterada",
        })
      ).status,
      200,
    );
    for (const item of items)
      assert.equal(
        (await request(server.url, `/movimentacoes/${item.id}`, "DELETE"))
          .status,
        204,
      );
    assert.equal(
      (await request(server.url, `/categorias/${category.id}`, "DELETE"))
        .status,
      204,
    );
  } finally {
    if (server && server.child.exitCode === null && !server.child.killed)
      await stop(server.child);
    for (const name of ["dados.json", "dados.json.tmp"]) {
      const p = path.join(dir, name);
      if (existsSync(p)) unlinkSync(p);
    }
    rmdirSync(dir);
  }
});

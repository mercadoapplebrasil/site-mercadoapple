#!/usr/bin/env node
// Robô do painel /adm: uma vez por dia busca as abas da planilha Gestão da Loja e remonta o painel. Sem IA.
// Precisa de SENHA_ADM e GESTAO_URL (segredos do GitHub Actions). As abas do Controle de Dívidas ficam como estão no painel.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const senha = process.env.SENHA_ADM || '', url = process.env.GESTAO_URL || '';
if (!senha || !url) { console.error('Faltam os segredos SENHA_ADM e GESTAO_URL.'); process.exit(1); }
const k = crypto.createHash('sha256').update(senha + '|gestao').digest('hex');
const r = await fetch(url + '?t=painel&k=' + k, {redirect: 'follow'});
const texto = await r.text();
let j; try { j = JSON.parse(texto); } catch (e) { console.error('A planilha não respondeu em JSON (HTTP ' + r.status + ').'); process.exit(1); }
if (j.erro || !j.abas) { console.error('A planilha recusou: ' + (j.erro || 'sem abas')); process.exit(1); }
const ESPERADAS = ['vendas', 'despesas', 'areceber', 'orcamentos', 'precos'];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'adm-'));
const dados = path.join(tmp, 'dados'), fonte = path.join(tmp, 'fonte');
fs.mkdirSync(dados);
for (const id of ESPERADAS) {
  const a = j.abas[id];
  if (!a || !Array.isArray(a.values) || a.values.length < 2) { console.error('Aba vazia ou ausente: ' + id + '. Nada foi alterado.'); process.exit(1); }
  fs.writeFileSync(path.join(dados, id + '.json'), JSON.stringify(a));
  console.log(id.padEnd(12) + (a.values.length - 1) + ' linhas na planilha');
}
const roda = (args) => execFileSync(process.execPath, [path.join(AQUI, 'montar.mjs'), ...args], {stdio: 'inherit', env: process.env});
try {
  roda(['--extrair', fonte]);
  roda(['--fonte', fonte, '--dados', dados, '--manter']);
} finally { fs.rmSync(tmp, {recursive: true, force: true}); }

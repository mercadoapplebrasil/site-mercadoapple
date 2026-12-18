#!/usr/bin/env node
// Monta /adm/index.html, o painel da loja com senha.
//
// Mesma tecnologia do /adm da Lotérica da Avenida: página estática, Web Crypto,
// chave tirada da senha com PBKDF2-SHA256 (600 000 voltas) e AES-256-GCM. A senha
// nunca fica guardada. A diferença: os dados vão cifrados com uma chave pública
// (RSA-OAEP) e só a chave privada fica presa à senha. Assim os dados podem ser
// atualizados sem ninguém precisar saber a senha.
//
// Uso:
//   SENHA_ADM='…' node tools/adm/montar.mjs --nova-chave   cria a chave (ou troca a senha); monte de novo depois
//   node tools/adm/montar.mjs --fonte DIR --dados DIR        monta adm/index.html
//   … --manter (com SENHA_ADM)                              leitor sem arquivo novo fica com as linhas do painel no ar
//   SENHA_ADM='…' node tools/adm/montar.mjs --verificar      abre adm/index.html com a senha e confere
//   SENHA_ADM='…' node tools/adm/montar.mjs --extrair DIR    devolve as fontes do painel guardadas (cifradas) em fonte.cofre.json
//
// --fonte: index.html, app.js, draw.js e ui.js do painel da loja (o painel do Claude).
// --dados: um arquivo <leitor>.json por leitor do painel, com a resposta crua do conector.
// As duas pastas ficam fora do repositório: dados e fontes em texto puro não vão pro GitHub.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const {subtle} = webcrypto;
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..');
const PAGINA = path.join(RAIZ, 'adm', 'index.html');
const ARQ_CHAVE = path.join(AQUI, 'chave.json');
const ARQ_FONTE = path.join(AQUI, 'fonte.cofre.json');
const VOLTAS = 600000;
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u) => Buffer.from(u).toString('base64');
const b64d = (s) => new Uint8Array(Buffer.from(s, 'base64'));
const sorteio = (n) => webcrypto.getRandomValues(new Uint8Array(n));
const args = process.argv.slice(2);
const opcao = (n) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : null;
};

async function chaveDaSenha(senha, sal, voltas, usos) {
  const base = await subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({name: 'PBKDF2', salt: sal, iterations: voltas, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, usos);
}

async function novaChave() {
  const senha = process.env.SENHA_ADM || '';
  if (senha.length < 12) throw new Error('Defina SENHA_ADM com pelo menos 12 caracteres.');
  const par = await subtle.generateKey(
    {name: 'RSA-OAEP', modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'},
    true, ['encrypt', 'decrypt']);
  const jwk = await subtle.exportKey('jwk', par.publicKey);
  const pk8 = new Uint8Array(await subtle.exportKey('pkcs8', par.privateKey));
  const s = sorteio(16);
  const i = sorteio(12);
  const kek = await chaveDaSenha(senha, s, VOLTAS, ['encrypt']);
  const c = new Uint8Array(await subtle.encrypt({name: 'AES-GCM', iv: i}, kek, pk8));
  const chave = {publica: {kty: jwk.kty, n: jwk.n, e: jwk.e}, privada: {s: b64(s), i: b64(i), n: VOLTAS, c: b64(c)}};
  fs.writeFileSync(ARQ_CHAVE, JSON.stringify(chave, null, 1) + '\n');
  console.log('Chave nova em ' + path.relative(RAIZ, ARQ_CHAVE) + '. Monte a página de novo pra valer.');
}

function trocar(texto, re, novo, nome, opcional) {
  if (!re.test(texto)) {
    if (opcional) {
      console.warn('aviso: não achei ' + nome + ' no painel; ficou como está.');
      return texto;
    }
    throw new Error('Não achei ' + nome + ' no index.html do painel.');
  }
  return texto.replace(re, () => novo);
}

function rodarLeitores(app, dir, antigas, fixas) {
  const leitores = {};
  const ctx = vm.createContext({console});
  ctx.window = ctx;
  ctx.dash = {
    loader: (id, o) => { leitores[id] = o; },
    calc() {}, draw() {}, setLink() {}, onData() {},
    data: () => ({status: 'loading', data: []}),
    colors: [],
  };
  vm.runInContext(app, ctx, {filename: 'app.js'});
  const linhas = {};
  for (const [id, leitor] of Object.entries(leitores)) {
    const arq = path.join(dir, id + '.json');
    // --linhas ARQ: linhas já prontas pra um leitor (quando a planilha de origem não dá pra ler daqui)
    if (fixas && Array.isArray(fixas[id])) { linhas[id] = fixas[id]; console.log('  ' + id.padEnd(14) + String(fixas[id].length).padStart(4) + ' linhas (informadas)'); continue; }
    if (!fs.existsSync(arq)) {
      // --manter: sem arquivo novo, o leitor fica com as linhas do painel que está no ar
      if (antigas && Array.isArray(antigas[id])) { linhas[id] = antigas[id]; console.log('  ' + id.padEnd(14) + String(antigas[id].length).padStart(4) + ' linhas (mantidas)'); continue; }
      throw new Error('Falta ' + id + '.json em ' + dir);
    }
    const bruto = JSON.parse(fs.readFileSync(arq, 'utf8'));
    const r = leitor.fn({answer: bruto, items: [bruto]});
    if (!r || !Array.isArray(r.rows)) throw new Error(id + ': o leitor não devolveu linhas.');
    linhas[id] = JSON.parse(JSON.stringify(r.rows));
    console.log('  ' + id.padEnd(14) + String(r.rows.length).padStart(4) + ' linhas');
  }
  return linhas;
}

async function cifrar(pub, carga) {
  const chavePub = await subtle.importKey('jwk', {kty: pub.kty, n: pub.n, e: pub.e, alg: 'RSA-OAEP-256', ext: true},
    {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['encrypt']);
  const k = sorteio(32);
  const i = sorteio(12);
  const ka = await subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt']);
  const c = new Uint8Array(await subtle.encrypt({name: 'AES-GCM', iv: i}, ka, enc.encode(JSON.stringify(carga))));
  const kc = new Uint8Array(await subtle.encrypt({name: 'RSA-OAEP'}, chavePub, k));
  return {v: 1, k: b64(kc), i: b64(i), c: b64(c)};
}

async function montar() {
  const fonte = opcao('--fonte');
  const dados = opcao('--dados');
  if (!fonte || !dados) throw new Error('Uso: node tools/adm/montar.mjs --fonte DIR --dados DIR');
  for (const d of [fonte, dados]) {
    const abs = path.resolve(d);
    if (abs === RAIZ || abs.startsWith(RAIZ + path.sep)) throw new Error('Use pastas fora do repositório: ' + d);
  }
  const ler = (f) => fs.readFileSync(path.join(fonte, f), 'utf8');
  const html = ler('index.html');
  const app = ler('app.js');
  const draw = ler('draw.js');
  const ui = ler('ui.js');

  const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
  if (!css) throw new Error('Não achei o <style> do painel.');
  const ini = html.indexOf("<div class='mab-conteudo'");
  const fim = html.lastIndexOf('</div>', html.indexOf('<script'));
  if (ini < 0 || fim <= ini) throw new Error('Não achei o conteúdo do painel no index.html.');
  let conteudo = html.slice(ini, fim).trim();
  conteudo = trocar(conteudo, /<button type='button' class='mab-bloquear' data-acao='bloquear'>[^<]*<\/button>/,
    "<div class='mab-topo-acoes'><button type='button' class='mab-bloquear' data-acao='tema' aria-label='Trocar entre tema claro e escuro'>Tema</button>" +
    "<button type='button' class='mab-bloquear' data-acao='sair'>Sair</button></div>", 'o botão Bloquear');
  conteudo = trocar(conteudo, /<p class='mab-sobre'>[^<]*<\/p>/, "<p class='mab-sobre' id='adm-retrato'>Painel de administração</p>", 'a linha do topo', true);
  conteudo = trocar(conteudo, /<p class='mab-rodape'>[\s\S]*?<\/p>/,
    "<p class='mab-rodape'>Retrato cifrado das planilhas da loja. Atualiza sozinho de manhã e no fim da tarde; o Fundo muda quando o Claude atualiza.</p>", 'o rodapé', true);
  conteudo = trocar(conteudo, /<li>Os números mudam sozinhos[\s\S]*?<\/li>/,
    '<li>Os números são um retrato das planilhas e mudam quando o painel é atualizado.</li>', 'a nota de atualização', true);
  const corte = ui.indexOf('// Acesso:');
  if (corte < 0) throw new Error('Não achei o bloco "// Acesso:" no ui.js.');

  console.log('Leitores:');
  let antigas = null;
  if (args.includes('--manter')) {
    if (!process.env.SENHA_ADM) throw new Error('--manter precisa de SENHA_ADM pra ler o painel que está no ar.');
    const atual = fs.readFileSync(PAGINA, 'utf8');
    const pega = (nome) => { const m = atual.match(new RegExp('var ' + nome + ' = (\\{[^\\n]*?\\});')); return m ? JSON.parse(m[1]) : null; };
    antigas = (await abrirCofre(process.env.SENHA_ADM, pega('CHAVE'), pega('COFRE'))).linhas;
  }
  const arqLinhas = opcao('--linhas');
  const fixas = arqLinhas ? JSON.parse(fs.readFileSync(arqLinhas, 'utf8')) : null;
  const linhas = rodarLeitores(app, dados, antigas, fixas);
  const carga = {v: 1, geradoEm: new Date().toISOString(), html: conteudo, js: [app, draw, ui.slice(0, corte)], linhas};
  const chave = JSON.parse(fs.readFileSync(ARQ_CHAVE, 'utf8'));
  const cofre = await cifrar(chave.publica, carga);

  const d3 = fs.readFileSync(path.join(AQUI, 'd3-mini.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  let pagina = fs.readFileSync(path.join(AQUI, 'casca.html'), 'utf8');
  for (const [marca, valor] of [
    ['/*CSS_PAINEL*/', css.trim()],
    ['/*D3*/', d3],
    ['"__CHAVE__"', JSON.stringify(chave.privada)],
    ['"__COFRE__"', JSON.stringify(cofre)],
  ]) {
    if (!pagina.includes(marca)) throw new Error('A casca.html não tem ' + marca);
    pagina = pagina.replace(marca, () => valor);
  }
  // Cópia cifrada das fontes, pra remontar o painel numa sessão nova (abre só com a senha).
  const fontes = {'index.html': html, 'app.js': app, 'draw.js': draw, 'ui.js': ui};
  fs.writeFileSync(ARQ_FONTE, JSON.stringify(await cifrar(chave.publica, {v: 1, guardadoEm: carga.geradoEm, arquivos: fontes})) + '\n');
  fs.mkdirSync(path.dirname(PAGINA), {recursive: true});
  fs.writeFileSync(PAGINA, pagina);
  console.log('Página: ' + path.relative(RAIZ, PAGINA) + ' (' + Math.round(pagina.length / 1024) + ' KB)');
  if (process.env.SENHA_ADM) await verificar();
}

async function abrirCofre(senha, CHAVE, COFRE) {
  const kek = await chaveDaSenha(senha, b64d(CHAVE.s), CHAVE.n, ['decrypt']);
  const pk8 = await subtle.decrypt({name: 'AES-GCM', iv: b64d(CHAVE.i)}, kek, b64d(CHAVE.c));
  const priv = await subtle.importKey('pkcs8', pk8, {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['decrypt']);
  const k = await subtle.decrypt({name: 'RSA-OAEP'}, priv, b64d(COFRE.k));
  const ka = await subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt']);
  return JSON.parse(dec.decode(await subtle.decrypt({name: 'AES-GCM', iv: b64d(COFRE.i)}, ka, b64d(COFRE.c))));
}

async function extrair() {
  const dir = opcao('--extrair');
  const senha = process.env.SENHA_ADM || '';
  if (!dir || !senha) throw new Error("Uso: SENHA_ADM='…' node tools/adm/montar.mjs --extrair DIR");
  const abs = path.resolve(dir);
  if (abs === RAIZ || abs.startsWith(RAIZ + path.sep)) throw new Error('Use uma pasta fora do repositório: ' + dir);
  const chave = JSON.parse(fs.readFileSync(ARQ_CHAVE, 'utf8'));
  const f = await abrirCofre(senha, chave.privada, JSON.parse(fs.readFileSync(ARQ_FONTE, 'utf8')));
  fs.mkdirSync(abs, {recursive: true});
  for (const [nome, texto] of Object.entries(f.arquivos)) fs.writeFileSync(path.join(abs, path.basename(nome)), texto);
  console.log('Fontes de ' + f.guardadoEm + ' em ' + abs + ': ' + Object.keys(f.arquivos).join(', '));
}

async function verificar() {
  const senha = process.env.SENHA_ADM || '';
  if (!senha) throw new Error('Defina SENHA_ADM pra verificar.');
  const pagina = fs.readFileSync(PAGINA, 'utf8');
  const pega = (nome) => {
    const m = pagina.match(new RegExp('var ' + nome + ' = (\\{[^\\n]*?\\});'));
    return m ? JSON.parse(m[1]) : null;
  };
  const CHAVE = pega('CHAVE');
  const COFRE = pega('COFRE');
  if (!CHAVE || !COFRE) throw new Error('Não achei CHAVE ou COFRE na página.');
  const carga = await abrirCofre(senha, CHAVE, COFRE);
  const resumo = Object.entries(carga.linhas).map(([k, v]) => k + ' ' + v.length).join(', ');
  console.log('Abriu com a senha. Retrato de ' + carga.geradoEm + ': ' + resumo + '.');
  let abriuErrada = false;
  try { await abrirCofre(senha + '!', CHAVE, COFRE); abriuErrada = true; } catch (e) { /* esperado */ }
  if (abriuErrada) throw new Error('Senha errada abriu o cofre.');
  console.log('Senha errada não abre.');
}

try {
  if (args.includes('--nova-chave')) await novaChave();
  else if (args.includes('--verificar')) await verificar();
  else if (args.includes('--extrair')) await extrair();
  else await montar();
} catch (e) {
  console.error('Erro: ' + e.message);
  process.exit(1);
}

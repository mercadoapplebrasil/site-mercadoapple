#!/usr/bin/env python3
"""Gera /afiliados/ (produtos do Mercado Livre que a loja indica).

A lista fica em tools/afiliados.json: nome, descricao (curta, opcional), foto (nome do arquivo em img/, opcional) e link.
Sem link, o produto sai só com o botão "Pedir pela loja".
Produto sem nome não entra na página. O visual (topo, menu, cores) vem do tools/index.src.html.
Uso: python3 tools/afiliados.py                  gera afiliados/index.html
     python3 tools/afiliados.py --previa SAIDA   gera uma prévia em um arquivo só, com os produtos sem nome marcados
"""
import base64, html, json, os, re, sys
from urllib.parse import quote

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "https://mercadoapplebrasil.com.br/afiliados/"
TITULO = "Produtos indicados | Mercado Apple Brasil"
DESC = "Acessórios que a Mercado Apple Brasil indica. Peça pela loja, no WhatsApp, e retire em Pirassununga."
ZAP = "https://wa.me/5519998899974?text="
CAIXA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.2v9.600L12 21l-8-4.200V7.200z"/><path d="M4 7.200l8 4.300 8-4.300M12 11.500V21"/></svg>'

CSS = """<style>
.secao.afi{border-top:0;padding-top:40px}
.afi h1{font-family:var(--disp);font-weight:800;font-size:clamp(36px,10vw,64px);line-height:.98;letter-spacing:-.035em;text-wrap:balance}
.afiLista{display:grid;gap:18px;margin-top:32px;padding:0;list-style:none}
@media(min-width:700px){.afiLista{grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}}
.afiItem{display:flex;flex-direction:column;border-radius:28px;overflow:hidden;background:var(--sup);box-shadow:inset 0 0 0 1px var(--linha)}
.afiFoto{aspect-ratio:4/3;display:grid;place-items:center;background:#f3f3f3;color:#8a8a90}
.afiFoto svg{width:72px;height:72px}.afiFoto img{width:100%;height:100%;object-fit:contain;padding:16px}
.afiTxt{display:flex;flex-direction:column;flex:1;padding:20px}
.afiTxt h2{font-size:22px;line-height:1.2;letter-spacing:-.01em}
.afiTxt p{color:var(--apoio);margin-top:6px}
.afiAcoes{display:grid;gap:10px;margin-top:auto;padding-top:18px}
.afiAcoes .bt{padding:0 14px;font-size:16px}
.afiAcoes small{color:var(--apoio);font-size:14px;text-align:center}
.afiPassos{margin:20px 0 0;padding-left:1.2em;display:grid;gap:10px;max-width:60ch}
.afiNota{color:var(--apoio);margin-top:24px;max-width:60ch;font-size:15px}
</style>"""


def item(p):
    e = lambda t: html.escape(t, quote=True)
    pend = not p["nome"]
    nome = p["nome"] or "Produto a confirmar"
    msg = f'Olá! Vi na página de produtos indicados e quero este pela loja: {nome}'
    if p.get("foto"):
        from PIL import Image
        w, h = Image.open(os.path.join(RAIZ, "img", p["foto"])).size
        foto = f'<img src="/img/{e(p["foto"])}" alt="{e(nome)}" width="{w}" height="{h}" loading="lazy" decoding="async">'
    else:
        foto = CAIXA
    desc = "Falta o nome e a foto deste produto." if pend else p.get("descricao", "")
    return (f'<li class="afiItem"><div class="afiFoto">{foto}</div><div class="afiTxt"><h2>{e(nome)}</h2>'
            + (f"<p>{e(desc)}</p>" if desc else "") +
            f'<div class="afiAcoes"><a class="bt zap" href="{ZAP}{quote(msg)}" target="_blank" rel="noopener">Pedir pela loja</a>'
            + (f'<a class="bt linha" href="{e(p["link"])}" target="_blank" rel="sponsored nofollow noopener">Comprar no Mercado Livre</a>'
               '<small>Link de indicação</small>' if p["link"] else "") + '</div></div></li>')


def pagina(previa=False):
    src = open(os.path.join(RAIZ, "tools", "index.src.html"), encoding="utf-8").read()
    prods = json.load(open(os.path.join(RAIZ, "tools", "afiliados.json"), encoding="utf-8"))
    prods = [p for p in prods if p["nome"] or previa]
    def pega(rx):
        m = re.search(rx, src, flags=re.S)
        if not m:
            raise SystemExit("afiliados: trecho não encontrado no index.src.html: " + rx)
        return m.group(0)
    raiz = lambda t: re.sub(r'(src|href|srcset)="(img/|tema\.js|manifest\.webmanifest|rld\.js)', r'\1="/\2', t).replace('href="#', 'href="/#')
    estilos = "\n".join(re.findall(r"<style[^>]*>.*?</style>", src, flags=re.S))
    csp = pega(r'<meta http-equiv="Content-Security-Policy"[^>]*>')
    icones = "\n".join(re.findall(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>|<meta name="(?:apple-mobile|mobile-web)[^>]*>', src))
    topo, rodape, gaveta = (pega(r) for r in (r'<header class="topo">.*?</header>', r"<footer>.*?</footer>", r'<nav id="gaveta".*?</nav>'))
    # a seção de presentes só existe no Natal
    topo, gaveta = (re.sub(r'\s*<a href="#presentes">[^<]*</a>', "", x) for x in (topo, gaveta))
    fundo = pega(r'<div[^>]*id="mnFundo"[^>]*></div>')
    temlink = any(p["link"] for p in prods)
    sub = "Peça pela loja e retire em Pirassununga" + (", ou compre direto pelo link do Mercado Livre." if temlink else ".")
    nota = ('<p class="afiNota">Se você comprar pelo link do Mercado Livre, a loja pode receber uma comissão. '
            'Nesse caso, a venda, a entrega e a garantia são com o vendedor de lá.</p>') if temlink else ""
    lista = "".join(item(p) for p in prods)
    scripts = "".join(f'<script src="/{s}"></script>' for s in ("rld.js", "menu.js", "notificacoes.js", "extras.js?v=6"))
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITULO}</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#ffffff">
<script src="/tema.js"></script>
{csp}
<link rel="canonical" href="{URL}">
{raiz(icones)}
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{TITULO}">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="https://mercadoapplebrasil.com.br/img/og-2.jpg">
<meta name="twitter:card" content="summary_large_image">
{estilos}
{CSS}
</head>
<body>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
{raiz(topo)}
<main id="conteudo">
<section class="secao afi"><div class="mio">
<h1>Produtos que a gente indica</h1>
<p class="sub">{sub}</p>
<ul class="afiLista">{lista}</ul>
</div></section>
<section class="secao"><div class="mio">
<h2>Como pedir pela loja</h2>
<ol class="afiPassos"><li>Toque em "Pedir pela loja" e mande a mensagem.</li><li>A gente responde com o preço, o prazo e a garantia do produto.</li><li>Quando chegar, você paga e retira na loja.</li></ol>
{nota}
</div></section>
</main>
{raiz(rodape)}
{fundo}
{raiz(gaveta)}
{scripts}
</body>
</html>
"""


def um_arquivo(p):
    """Embute scripts e imagens, para a prévia abrir fora do site."""
    p = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>|<link rel="(?:manifest|icon|apple-touch-icon|canonical)"[^>]*>|<source[^>]*>', "", p)
    p = re.sub(r'<script src="/(tema|menu)\.js"></script>', lambda m: "<script>" + open(os.path.join(RAIZ, m.group(1) + ".js"), encoding="utf-8").read() + "</script>", p)
    p = re.sub(r'<script src="/[^"]*"></script>', "", p)
    tipo = lambda f: "jpeg" if f.endswith("jpg") else f.rsplit(".", 1)[1]
    p = re.sub(r'src="/(img/[^"]+)"', lambda m: f'src="data:image/{tipo(m.group(1))};base64,{base64.b64encode(open(os.path.join(RAIZ, m.group(1)), "rb").read()).decode()}"', p)
    return re.sub(r'href="/(?!/)', 'href="https://mercadoapplebrasil.com.br/', p)


def gerar():
    os.makedirs(os.path.join(RAIZ, "afiliados"), exist_ok=True)
    open(os.path.join(RAIZ, "afiliados", "index.html"), "w", encoding="utf-8").write(pagina())


if __name__ == "__main__":
    if sys.argv[1:2] == ["--previa"]:
        open(sys.argv[2], "w", encoding="utf-8").write(um_arquivo(pagina(True)))
    else:
        gerar()

#!/usr/bin/env python3
"""Monta o index.html a partir de tools/index.src.html.

Troca o marcador <!--VITRINE--> pelos cards de produto, com as fotos em WebP
(2 tamanhos) e JPG de reserva, sempre com largura e altura fixas.
Troca também <!--PRESENTES--> pelos cards de Natal (lista PRESENTES).
Para mudar a vitrine, edite só a lista VITRINE abaixo e rode:  python3 tools/build.py
"""
import html, json, os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# aba, nome, descrição, foto, cor de fundo, tema do texto, encaixe da foto, alvo no montador (categoria, modelo opcional)
VITRINE = [
    ("iphone", "iPhone 18 Pro e 18 Pro Max", "Bordô, Prata, Azul Glacial e Preto", "iphone-18-pro", "#f6f6f8", "claro", "contain", ("iphone", None)),
    ("iphone", "iPhone Air", "O iPhone mais fino que a Apple já fez", "iphone-air", "#fafafa", "claro", "contain", ("iphone", "iPhone Air")),
    ("iphone", "iPhone 17e", "O iPhone novo mais em conta", "iphone-17e", "#ffffff", "claro", "cover-top", ("iphone", "iPhone 17e")),
    ("iphone", "iPhone 16", "Preto, Branco, Rosa, Verde-acinzentado e Ultramarino", "iphone-16", "#f5f5f7", "claro", "contain", ("iphone", "iPhone 16")),
    ("iphone", "iPhone Duo", "O iPhone que dobra", "iphone-duo", "#ffffff", "claro", "cover-top", ("iphone", "iPhone Duo")),
    ("watch", "Apple Watch Series 12", "42 e 46 mm", "watch-series-12", "#000000", "escuro", "contain", ("watch", "Apple Watch Series 12")),
    ("watch", "Apple Watch Ultra", "O mais resistente, pra esporte e aventura", "watch-ultra-4", "#000000", "escuro", "contain", ("watch", "Apple Watch Ultra")),
    ("watch", "Apple Watch SE 3", "40 e 44 mm, ótimo pra começar", "watch-se-3", "#ffffff", "claro", "contain", ("watch", "Apple Watch SE 3")),
    ("airpods", "AirPods Pro 3", "Cancelamento de ruído ativo", "airpods-pro", "#f3f3f5", "claro", "contain", ("airpods", "AirPods Pro 3")),
    ("airpods", "AirPods 5", "Leves, pra usar o dia todo", "airpods-5", "#ffffff", "claro", "contain", ("airpods", "AirPods 5")),
    ("airpods", "AirPods Max", "Som de estúdio, com USB-C", "airpods-max-2", "#ffffff", "claro", "cover-top", ("airpods", "AirPods Max")),
    ("ipad", "iPad Air M4", "11 e 13 polegadas", "ipad-air-m4", "#c9e4ef", "claro", "cover-top", ("ipad", None)),
    ("ipad", "iPad A16", "Azul, Rosa, Amarelo e Prata", "ipad-a16", "#ffffff", "claro", "cover-top", ("ipad", 'iPad A16 11"')),
    ("ipad", "iPad mini", "Cabe numa mão", "ipad-mini", "#f5f5f5", "claro", "cover-top", ("ipad", "iPad mini")),
    ("ipad", "iPad Pro M5", "O iPad mais poderoso", "ipad-pro", "#000000", "escuro", "contain", ("ipad", None)),
    ("ipad", "Apple Pencil", "Pencil Pro e Pencil USB-C", "apple-pencil", "#000000", "escuro", "cover-top", ("ipad", "Apple Pencil")),
    ("mac", "MacBook Air M5", "13 e 15 polegadas", "macbook-air", "#dfecf5", "claro", "cover-top", ("mac", None)),
    ("mac", "MacBook Neo", "O MacBook mais em conta", "macbook-neo", "#f5f5f5", "claro", "cover-top", ("mac", 'MacBook Neo 13"')),
    ("mac", "MacBook Pro", "14 e 16 polegadas, chips M5", "macbook-pro", "#000000", "escuro", "contain", ("mac", None)),
    ("mac", "Mac mini", "Pequeno e potente", "mac-mini-m6", "#f8f7f3", "claro", "contain", ("mac", "Mac mini")),
    ("mais", "Acessórios", "Carregador, cabo, capinha, película e AirTag", None, None, "texto", None, ("mais", None)),
    ("mais", "Seminovos", "iPhone seminovo com 90 dias de garantia da loja", None, None, "texto", None, ("iphone", "iPhone seminovo")),
]

ABAS = [("iphone", "iPhone"), ("watch", "Apple Watch"), ("airpods", "AirPods"), ("ipad", "iPad"), ("mac", "Mac"), ("mais", "Acessórios e mais")]


# Natal: pra quem é o presente, o que sugerir e a mensagem que abre no WhatsApp
PRESENTES = [
    ("Pra mãe", "Apple Watch SE 3, AirPods 5 ou iPad", "um presente de Natal pra minha mãe"),
    ("Pro pai", "Apple Watch Series 12, AirPods Pro 3 ou iPhone 17e", "um presente de Natal pro meu pai"),
    ("Pros filhos", "iPhone 17e, iPad ou AirPods 5", "um presente de Natal pros meus filhos"),
    ("Pro amor", "AirPods Pro 3, Apple Watch ou iPhone", "um presente de Natal pro meu amor"),
    ("Amigo secreto", "Capinha, cabo ou carregador original", "um presente de amigo secreto"),
]
# Carrossel "Todos os iPhones" (12/12/2026, pedido do Vila): um card por modelo que a loja vende, do mais novo ao mais antigo.
# O nome tem de ser igual ao do montador (assets/app.js). A foto é img/mod-<slug>.webp (foto do modelo em todas as cores,
# da página "Identificar o modelo do iPhone" do Suporte da Apple); o build gera a versão de 480 px e o JPG de reserva.
MODELOS = [
    "iPhone Duo", "iPhone 18 Pro Max", "iPhone 18 Pro", "iPhone 17e", "iPhone 17 Pro Max", "iPhone 17 Pro", "iPhone 17", "iPhone Air",
    "iPhone 16e", "iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16 Plus", "iPhone 16", "iPhone 15 Pro Max", "iPhone 15 Pro", "iPhone 15 Plus",
    "iPhone 15", "iPhone 14 Pro Max", "iPhone 14 Pro", "iPhone 14 Plus", "iPhone 14", "iPhone SE (3ª geração)", "iPhone 13 Pro Max",
    "iPhone 13 Pro", "iPhone 13", "iPhone 13 mini", "iPhone 12 Pro Max", "iPhone 12 Pro", "iPhone 12", "iPhone 12 mini",
    "iPhone 11 Pro Max", "iPhone 11 Pro", "iPhone 11",
]


def slug_modelo(nome):
    import re, unicodedata
    s = unicodedata.normalize("NFD", nome.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").replace("ª", "").replace("º", "")
    return "mod-" + re.sub(r"[^a-z0-9]+", "-", s).strip("-")


# iPads (12/12/2026): nome igual ao do montador, e o arquivo da foto (página "Identificar o modelo do iPad" do Suporte da Apple).
IPADS = [
    ('iPad Pro M5 13"', "mod-ipad-pro-m5-13"), ('iPad Pro M5 11"', "mod-ipad-pro-m5-11"), ('iPad Air M4 13"', "mod-ipad-air-m4-13"),
    ('iPad Air M4 11"', "mod-ipad-air-m4-11"), ("iPad mini", "mod-ipad-mini"), ('iPad A16 11"', "mod-ipad-a16-11"),
]


def modelos(lista=None, cat="iphone", rotulo="Modelos de iPhone"):
    lista = lista or [(n, slug_modelo(n)) for n in MODELOS]
    cards = []
    for nome, s in lista:
        orig = os.path.join(RAIZ, "img", s + ".webp")
        im = Image.open(orig)
        w, h = im.size
        p480, jpg = os.path.join(RAIZ, "img", "w", s + "-480.webp"), os.path.join(RAIZ, "img", s + ".jpg")
        if not os.path.exists(p480):
            im.resize((480, round(h * 480 / w)), Image.LANCZOS).save(p480, "WEBP", quality=82, method=6)
        if not os.path.exists(jpg):
            fundo = Image.new("RGB", im.size, "#ffffff")
            fundo.paste(im.convert("RGBA"), mask=im.convert("RGBA").split()[3])
            fundo.save(jpg, "JPEG", quality=80, optimize=True, progressive=True)
        cards.append(
            f'<article class="mod"><div class="modFoto"><picture><source type="image/webp" srcset="img/w/{s}-480.webp 480w, img/{s}.webp {w}w" '
            f'sizes="(min-width: 700px) 230px, 62vw"><img src="img/{s}.jpg" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></picture></div>'
            f'<h3>{esc(nome)}</h3><button type="button" class="cBtn" data-cat="{cat}" data-m="{esc(nome)}">Quero este</button></article>')
    return ('<div class="carro"><button type="button" class="carBt ant" aria-label="Modelos anteriores" hidden>'
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
            f'<div class="carTrilho" tabindex="0" role="group" aria-label="{rotulo}, {len(lista)} no total">{"".join(cards)}</div>'
            '<button type="button" class="carBt prox" aria-label="Próximos modelos" hidden>'
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>')


LACO = ('<svg class="laco" viewBox="0 0 48 46" aria-hidden="true">'
        '<path d="M22 22 14 43M26 22l8 21" stroke="#f2c14e" stroke-width="5" stroke-linecap="round"/>'
        '<path d="M24 21C14 5 2 7 4 17s14 8 20 4Zm0 0C34 5 46 7 44 17s-14 8-20 4Z" fill="#f2c14e" stroke="#000" stroke-width="2"/>'
        '<circle cx="24" cy="21" r="5" fill="#e0a232" stroke="#000" stroke-width="2"/></svg>')


def presentes():
    from urllib.parse import quote
    out = []
    for quem, ideias, pedido in PRESENTES:
        txt = quote(f"Olá! Vim pelo site e quero {pedido}. Pode me ajudar a escolher?")
        out.append(f'<article class="presente"><h3>{esc(quem)}</h3><span class="fita" aria-hidden="true">{LACO}</span><p>{esc(ideias)}</p>'
                   f'<a class="bt zap" href="https://wa.me/5519998899974?text={txt}" data-zap>Pedir sugestão</a></article>')
    return "".join(out)


def esc(s):
    return html.escape(s, quote=True)


def foto(nome, fit, primeira):
    im = Image.open(os.path.join(RAIZ, "img", nome + ".jpg"))
    w, h = im.size
    cls = "corta" if fit == "cover-top" else ""
    carregar = 'fetchpriority="high"' if primeira else 'loading="lazy"'
    return (
        f'<picture><source type="image/webp" srcset="img/w/{nome}-480.webp 480w, img/w/{nome}-960.webp {min(960, w)}w" '
        f'sizes="(min-width: 980px) 260px, min(78vw, 330px)">'
        f'<img src="img/{nome}.jpg" alt="" width="{w}" height="{h}" {carregar} decoding="async"'
        f'{(" class=" + chr(34) + cls + chr(34)) if cls else ""}></picture>'
    )


def card(item, primeira):
    aba, nome, desc, img, bg, tema, fit, (cat, modelo) = item
    alvo = f'data-cat="{cat}"' + (f' data-m="{esc(modelo)}"' if modelo else "")
    if tema == "texto":
        return (f'<article class="card texto"><div class="cTxt"><h3>{esc(nome)}</h3><p>{esc(desc)}</p>'
                f'<button type="button" class="cBtn" {alvo}>Montar orçamento</button></div></article>')
    return (f'<article class="card {tema}" style="--bg:{bg}"><div class="cFoto">{foto(img, fit, primeira)}</div>'
            f'<div class="cTxt"><h3>{esc(nome)}</h3><p>{esc(desc)}</p>'
            f'<button type="button" class="cBtn" {alvo}>Montar orçamento</button></div></article>')


def vitrine():
    tabs, paineis = [], []
    for i, (aba, rot) in enumerate(ABAS):
        sel = "true" if i == 0 else "false"
        tabs.append(f'<button type="button" role="tab" id="t-{aba}" aria-controls="p-{aba}" aria-selected="{sel}"'
                    f'{"" if i == 0 else " tabindex=" + chr(34) + "-1" + chr(34)}>{rot}</button>')
        itens = [card(v, i == 0 and k == 0) for k, v in enumerate(x for x in VITRINE if x[0] == aba)]
        paineis.append(f'<div class="trilho" role="tabpanel" id="p-{aba}" aria-labelledby="t-{aba}" tabindex="0"'
                       f'{"" if i == 0 else " hidden"}>{"".join(itens)}</div>')
    return (f'<div class="abas" role="tablist" aria-label="Categorias de produto"><span class="abaFundo" aria-hidden="true"></span>{"".join(tabs)}</div>'
            + "".join(paineis))


def empacotar_js():
    """Minifica assets/app.js (terser, se houver Node) e grava com o hash do conteúdo no nome:
    quando o arquivo muda o nome muda, então nenhum celular fica com versão velha em cache."""
    import glob, hashlib, subprocess
    fonte = os.path.join(RAIZ, "assets", "app.js")
    codigo = open(fonte, encoding="utf-8").read()
    try:
        r = subprocess.run(["npx", "-y", "terser@5.51.4", fonte, "--compress", "--mangle"], capture_output=True, text=True, timeout=180)
        if r.returncode == 0 and len(r.stdout) > 1000:
            codigo = r.stdout
        else:
            print("aviso: terser falhou, app.js vai sem minificar")
    except Exception as e:  # sem Node: publica o arquivo como está
        print("aviso: sem terser (", e, "), app.js vai sem minificar")
    nome = "assets/app." + hashlib.sha256(codigo.encode()).hexdigest()[:10] + ".js"
    for velho in glob.glob(os.path.join(RAIZ, "assets", "app.*.js")):
        os.remove(velho)
    open(os.path.join(RAIZ, nome), "w", encoding="utf-8").write(codigo)
    return nome


def enxugar_css(pagina):
    """Tira comentários e quebras de linha do <style> (não mexe dentro das regras)."""
    import re
    def limpa(m):
        css = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S)
        return "<style>" + "".join(l.strip() for l in css.splitlines()) + "</style>"
    return re.sub(r"<style>(.*?)</style>", limpa, pagina, flags=re.S)


# Depois do Natal o cartão de compartilhamento (WhatsApp, redes) volta ao normal sozinho:
# o build troca título, descrição e imagem, e o .github/workflows/pos-natal.yml roda o build no dia 25/12.
NATAL_FIM = "2026-12-24"
OG_NATAL = ("🎄 Natal Mercado Apple · Presente Apple em Pirassununga",
            "iPhone, Apple Watch, AirPods, iPad e Mac novos e lacrados, com Garantia Apple.",
            "img/og-natal-2.jpg")
OG_NORMAL = ("Mercado Apple Brasil · Apple novo e lacrado em Pirassununga",
             "Monte seu orçamento de iPhone, iPad, Mac, Apple Watch ou AirPods e receba no WhatsApp.",
             "img/og-2.jpg")


def compartilhamento(pagina, hoje=None):
    from datetime import datetime
    from zoneinfo import ZoneInfo
    hoje = hoje or os.environ.get("HOJE") or datetime.now(ZoneInfo("America/Sao_Paulo")).date().isoformat()
    if hoje <= NATAL_FIM:
        return pagina
    for de, para in zip(OG_NATAL, OG_NORMAL):
        if de not in pagina:
            raise SystemExit("build: texto de Natal do compartilhamento não encontrado: " + de)
        pagina = pagina.replace(de, para)
    return pagina


def foto_embaixo(pagina):
    """No celular a foto do iPhone (com o selo de Natal) desce pra depois dos presentes.
    O bloco é um só no index.src.html (entre FOTO:INICIO e FOTO:FIM); aqui ele é copiado pro
    marcador <!--FOTOBAIXO--> e o CSS mostra a cópia de baixo no celular e a de cima no computador."""
    import re
    m = re.search(r"<!--FOTO:INICIO-->(.*?)<!--FOTO:FIM-->", pagina, flags=re.S)
    if not m or pagina.count("<!--FOTOBAIXO-->") != 1:
        raise SystemExit("build: marcadores da foto do topo (FOTO:INICIO, FOTO:FIM, FOTOBAIXO) não encontrados")
    copia = m.group(1).replace(' fetchpriority="high"', ' loading="lazy"')
    pagina = pagina.replace("<!--FOTOBAIXO-->", '<div class="secao fotoBaixo"><div class="mio">' + copia + "</div></div>")
    return pagina.replace("<!--FOTO:INICIO-->", "").replace("<!--FOTO:FIM-->", "")


def main():
    src = open(os.path.join(RAIZ, "tools", "index.src.html"), encoding="utf-8").read()
    out = foto_embaixo(src).replace("<!--VITRINE-->", vitrine()).replace("<!--PRESENTES-->", presentes()).replace("<!--MODELOS-->", modelos()).replace("<!--IPADS-->", modelos(IPADS, "ipad", "Modelos de iPad"))
    out = out.replace('<script src="assets/app.js" defer></script><!--APPJS-->', f'<script src="{empacotar_js()}" defer></script>')
    out = enxugar_css(compartilhamento(out))
    open(os.path.join(RAIZ, "index.html"), "w", encoding="utf-8").write(out)
    # Sitemap com a data da última publicação (o Google usa o lastmod pra saber que mudou)
    from datetime import datetime
    from zoneinfo import ZoneInfo
    hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date().isoformat()
    open(os.path.join(RAIZ, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'  <url><loc>https://mercadoapplebrasil.com.br/</loc><lastmod>{hoje}</lastmod></url>\n'
        f'  <url><loc>https://mercadoapplebrasil.com.br/privacidade/</loc><lastmod>{hoje}</lastmod></url>\n'
        f'  <url><loc>https://mercadoapplebrasil.com.br/afiliados/</loc><lastmod>{hoje}</lastmod></url>\n'
        '</urlset>\n')
    sys.path.insert(0, os.path.join(RAIZ, "tools"))
    import afiliados
    afiliados.gerar()
    print("index.html:", len(out.encode()), "bytes")


if __name__ == "__main__":
    main()

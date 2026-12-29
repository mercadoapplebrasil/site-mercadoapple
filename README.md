# site-mercadoapple

Site da Mercado Apple Brasil (mercadoapplebrasil.com.br), publicado pelo GitHub Pages a partir do branch `main`.

## Como mudar o site

1. Edite `tools/index.src.html` (texto e visual), `assets/app.js` (montador, Natal, sons) ou as listas em `tools/build.py` (vitrine e presentes).
2. Rode `python3 tools/build.py`. Ele gera o `index.html`, o `sitemap.xml` e o `assets/app.<hash>.js` minificado.
3. Rode `python3 tools/check.py`. Ele confere arquivos citados, âncoras, dados pro Google e se o build está em dia.
4. Faça o commit e o push. O GitHub repete a conferência a cada push (aba Actions).

Nunca edite o `index.html` nem o `assets/app.<hash>.js` na mão: o build escreve por cima.

## Produtos indicados (/afiliados/)

A lista fica em `tools/afiliados.json` (nome, descrição, foto em `img/` e link de indicação do Mercado Livre). O `tools/build.py` gera a página. Sem link, o produto sai só com o botão do WhatsApp.

## O que protege o site

- O nome do JavaScript muda quando o conteúdo muda, então ninguém fica com versão velha em cache.
- A página só aceita script do próprio site e da medição de acessos da Cloudflare (Content-Security-Policy).
- Campanhas com data (Natal) ligam e desligam sozinhas pelo relógio de Brasília. O título e a imagem de compartilhamento (og) também: até 24/12 o build publica o cartão de Natal; depois, o normal (`compartilhamento()` em tools/build.py). O `.github/workflows/pos-natal.yml` roda o build sozinho na madrugada de 25/12.

## Carrossel "Todos os iPhones que a gente vende" (12/12/2026)

- Seção `#iphones`, logo depois da vitrine. Um card por modelo, do mais novo ao mais antigo; o botão "Quero este" abre o modelo no montador.
- A lista é `MODELOS` em `tools/build.py`. O nome tem de ser igual ao do montador (`assets/app.js`).
- Foto de cada modelo: `img/mod-<modelo>.webp` (o modelo em todas as cores, da página "Identificar o modelo do iPhone" do Suporte da Apple). O build cria sozinho `img/w/mod-<modelo>-480.webp` e `img/mod-<modelo>.jpg`.
- Modelo novo: pôr a foto em `img/` com esse nome, acrescentar o nome em `MODELOS` e rodar o build.
- No celular desliza com o dedo; no computador tem setas. Ele anda sozinho devagar até o primeiro toque (e não anda com "reduzir movimento" ligado).
- As fotos originais de todos os modelos estão no Drive, pasta "iPhones - fotos de todos os modelos (Suporte Apple)".
- 12/12/2026: mesma coisa para iPad, na seção `#ipads` ("Todos os iPads que a gente vende"). A lista é `IPADS` em `tools/build.py` (nome do montador + arquivo da foto). O "iPad mini" usa a foto do mini mais novo (A20 Pro). As fotos originais de todos os iPads estão no Drive, pasta "iPads - fotos de todos os modelos (Suporte Apple)".

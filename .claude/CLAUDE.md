# Mercado Apple Brasil (mercadoapplebrasil.com.br)

Loja. Sem preço na página: o cliente monta o pedido e manda pelo WhatsApp. Site estático no GitHub Pages, branch `main`, pasta raiz. Detalhes: `README.md` e `ROADMAP.md`.

## Aqui
- O `index.html`, o `sitemap.xml` e o `assets/app.<hash>.js` são GERADOS. Edite `tools/index.src.html`, `assets/app.js` ou `tools/build.py` e rode `python3 tools/build.py` e `python3 tools/check.py` (os dois precisam do Pillow).
- Escreva "Garantia Apple", nunca "1 ano". Prazo sempre "2 a 6 dias úteis", sem data limite de pedido.
- `adm/` é o painel interno; os dados dele vêm do robô `painel.yml`. Não editar à mão.
- A página tem Content-Security-Policy: script ou serviço de fora não funciona sem entrar nela.

## Regras de todos os sites
- Textos em português do Brasil. Na tela, escreva "notificação", nunca "aviso".
- `git pull --rebase` antes de editar e antes do push: há robôs e tarefas publicando nos repositórios. Nada de comando destrutivo no git.
- Só entra informação com fonte. Nada de segredo, senha ou dado de cliente aqui: o repositório é público.
- Mudou visual ou código: abrir em 375 e 414 px, no claro e no escuro, sem rolagem lateral, sem erro de JavaScript e sem imagem quebrada. Depois do push, conferir se o GitHub Pages publicou.
- Não apagar `CNAME`, `google5dd4744fd3b29297.html` (Search Console) nem os ícones da raiz.
- Padrão completo: `.github/PADRAO-SITES.md` no repositório lotoavenida e `PADRAO.md` no Bolaoloteca (é de lá, em `fonte/`, que sai o `extras.js` de todos).

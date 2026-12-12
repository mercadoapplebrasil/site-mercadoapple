# Roadmap · Mercado Apple Brasil · mercadoapplebrasil.com.br

Site da loja, com montador de orçamento pelo WhatsApp. Nunca editar o index.html direto: tools/index.src.html → python3 tools/build.py → python3 tools/check.py.

Atualizado em 09/12/2026. Rotina, padrões e notificações: ver PADRAO.md no repositório Bolaoloteca.

## Feito
- [x] Notificações (10/12): sino no topo (painel em /notificacoes.js); novidade da loja é mandada à mão pelo aviso.json
- [x] Montador de orçamento, Instagram, perguntas frequentes
- [x] SEO: ElectronicsStore, FAQPage, sitemap, robots
- [x] Search Console verificado e sitemap enviado (05/12)
- [x] Modo claro (padrão) e escuro pelo botão do rodapé (08/12)
- [x] Padrão dos sites (09/12): favicon.ico, ícone maskable, manifest completo, meta de app, link de pular, og/twitter completos, página de Privacidade (link no rodapé) e 404 no visual do site
- [x] Acessibilidade conferida (axe) nos dois modos de cor, em celular e computador: sem violação (09/12)
- [x] Link pra loja irmã Mercado X Brasil (mercadoxbrasil.com.br) no rodapé: "Procurando outras marcas?" (09/12)
- [x] Garmin saiu do site (montador, vitrine e dados pro Google): a Mercado Apple fica só com Apple, e Garmin passa pra Mercado X (09/12)
- [x] Kit de identidade visual (09/12) no Drive › DESENVOLVEDOR › SITES › Mercado Apple Brasil (os originais do selo seguem em "Logos e mascote")
- [x] Rodapé menor (09/12), com o link da loja irmã
- [x] **Versão 1.0 (10/12/2026): lançamento público.** O número da versão fica no rodapé; mudança grande daqui pra frente vira 1.1, 1.2…

## Próximos (em ordem)
- [ ] Trocar a imagem de compartilhamento de Natal (img/og-natal.jpg) depois das festas
- [ ] Conferir o Perfil da Empresa no Google
- [x] Privacidade: diz que o pedido em montagem, os sons e a música ficam salvos no aparelho e cita o link da Mercado X (12/12/2026; texto no paginas_apoio.py do Bolaoloteca)
- [ ] Medição de acessos sem cookies (decisão do Vila)

## Depois
- [ ] Páginas por categoria (iPhone, iPad, Mac, Watch) para busca
- [ ] Notificações de oferta, se fizer sentido para a loja

## Checklist de toda mudança
- git pull --rebase antes de editar e antes de publicar (mais de uma sessão mexe nos sites).
- Conferir em tela de celular, nos dois modos de cor, e sem erro no console.
- Página nova: link no rodapé quando fizer sentido e entrada no sitemap.xml. Se ela coletar ou mandar algo para fora, atualizar a Privacidade (fonte/sites/paginas_apoio.py no repositório Bolaoloteca).
- Atualizar o lastmod do sitemap.xml quando mudar conteúdo.
- Marcar aqui o que foi feito.
- A Privacidade e a 404 saem de fonte/sites/paginas_apoio.py (repositório Bolaoloteca) e seguem a CSP do site: só scripts de arquivo (tema.js), nada embutido.

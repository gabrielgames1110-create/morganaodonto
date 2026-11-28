# Morgana Odonto — site

Site da Morgana Odonto, consultório odontológico em Venâncio Aires (RS).

## Como publicar no GitHub Pages

1. Entre em [github.com](https://github.com), clique em **New** e crie um repositório **público** (ex.: `morgana-odonto`).
2. No repositório, clique em **Add file → Upload files** e arraste **o conteúdo** desta pasta. O `index.html` precisa ficar na raiz, não dentro de outra pasta. Clique em **Commit changes**.
3. Vá em **Settings → Pages**. Em *Source*, escolha **Deploy from a branch**; em *Branch*, **main** e **/ (root)**. Clique em **Save**.
4. Em 1 a 2 minutos o site abre em `https://SEU-USUARIO.github.io/morgana-odonto/`.

**Domínio próprio (opcional):** em *Settings → Pages → Custom domain*, informe o domínio (ex.: `www.morganaodonto.com.br`). No painel onde o domínio foi registrado, crie um registro **CNAME** de `www` apontando para `SEU-USUARIO.github.io`.

## Bom saber

- O site só funciona hospedado. Abrir o `index.html` com duplo clique no computador mostra a página em branco.
- Precisa de internet: React e Babel são carregados de unpkg.com.
- Agendamento: o formulário abre o WhatsApp (51) 99710-1050 com a mensagem pronta (nome, telefone, data e horário). Nenhum dado fica guardado no site.
- Animações de rolagem: `css/motion.css` e `js/motion.js`. Quem ativou "reduzir movimento" no aparelho vê o site sem elas.
- Para trocar uma foto, substitua o arquivo em `assets/photos` mantendo o mesmo nome.
- Antes e depois: a seção fica oculta até haver fotos. Coloque as imagens (4:5) em `assets/photos` e liste-as em `RESULTS`, no início de `js/sections.jsx`. Publique só com autorização por escrito do paciente.

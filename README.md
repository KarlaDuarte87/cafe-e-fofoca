# Jantar & Fofoca

Convite digital para o **Encontro Anual de Senhorinhas** (Jantar & Fofoca), no visual clássico azul-marinho inspirado no tema Chateau Blue.

## Como ver

Abra `index.html` no navegador, ou:

```bash
npx serve .
```

## Editar dados do evento

Tudo fica em `js/config.js`:

- data/hora (`dateISO`, `timeDisplay`, dia/mês/ano)
- local e endereço
- programação (`schedule`)
- WhatsApp do RSVP (`rsvpWhatsApp`, só números com DDI)

## Estrutura

```
cafe-e-fofoca/
  index.html
  css/styles.css
  js/config.js
  js/main.js
  assets/          # artes do tema (nuvens, castelo, florais) + opcional musica.mp3
```

Música de fundo: coloque `assets/musica.mp3` e use o botão no canto inferior direito.

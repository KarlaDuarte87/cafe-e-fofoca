# Confirmações no Google Sheets

## Passo a passo

1. Abra [Google Sheets](https://sheets.google.com) e crie uma planilha (ex.: `Jantar e Fofoca — RSVP`).
2. **Extensões → Apps Script**.
3. Apague o código padrão e cole o conteúdo de `Code.gs`.
4. Salve → **Implantar → Nova implantação**:
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem tem acesso: **Qualquer pessoa**
5. Copie a URL (`https://script.google.com/macros/s/.../exec`).
6. Cole em `js/config.js` no campo `googleScriptUrl`.
7. Faça commit/push (a Vercel atualiza sozinha).

## Links das ladies

- https://cafe-e-fofoca.vercel.app/?lady=andressa
- https://cafe-e-fofoca.vercel.app/?lady=maria-alice
- https://cafe-e-fofoca.vercel.app/?lady=ana-paula
- https://cafe-e-fofoca.vercel.app/?lady=karla

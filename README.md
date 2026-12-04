# Controle de vendas | Embracon Anália Franco

Painel simples em React + Vite + Tailwind. Mostra quem vendeu, o que vendeu e o que falta cobrar, lendo uma planilha do Google Sheets (atualiza a cada 60 s).

## Como usar
1. Suba `docs/planilha-controle-vendas.xlsx` no Google Sheets.
2. Na aba **Vendas**, uma linha por venda: Data, Consultor, Categoria, Valor, Recebido. No Valor pode digitar `50k`, `100k`, `1,5mi`.
3. Google Sheets: Arquivo > Compartilhar > **Publicar na web** > aba *Vendas* > **CSV**. Copie o link.
4. Copie `.env.example` para `.env`, cole o link em `VITE_SHEET_CSV_URL` e defina `VITE_PCT_MINHA`.

## Rodar
```
npm install
npm run dev
```
`npm run build` gera a pasta `dist` (Vercel, Netlify ou GitHub Pages). Cadastre as variáveis do `.env` na hospedagem.

## Estrutura
```
public/        logotipo, mãozinha e imagem 3D
docs/          planilha modelo
src/config.ts  variáveis do .env
src/lib/       leitura da planilha
src/components Loading
src/App.tsx    painel
```
O link publicado do Sheets é público para quem tiver o endereço.

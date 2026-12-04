# Controle de vendas | Embracon Anália Franco

Painel em React + Vite + Tailwind que lê uma planilha do Google Sheets e atualiza sozinho a cada 60 segundos.

## Como funciona
1. Suba `docs/planilha-controle-vendas.xlsx` no Google Sheets.
2. Preencha a aba **Vendas** (Data, Cliente, Categoria, Consultor, Crédito, Status, Comissão recebida).
3. No Sheets: Arquivo > Compartilhar > **Publicar na web** > aba *Vendas* > formato **CSV** > Publicar. Copie o link.
4. Copie `.env.example` para `.env` e preencha `VITE_SHEET_CSV_URL` com o link. Ajuste leads e percentuais.

## Rodar
```
npm install
npm run dev
```

## Publicar
`npm run build` gera a pasta `dist`. Funciona em Vercel, Netlify ou GitHub Pages. Nas hospedagens, cadastre as mesmas variáveis do `.env`.

## Estrutura
```
public/        logotipo e imagem 3D
docs/          planilha modelo
src/config.ts  variáveis do .env
src/lib/       leitura da planilha (CSV)
src/components Loading
src/App.tsx    painel
```

Obs.: o link publicado do Sheets é público para quem tiver o endereço. Não coloque dados sensíveis além do necessário.

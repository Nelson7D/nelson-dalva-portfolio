# Portfólio de Nelson Dalva

Site publicado: **https://nelsondalva.web.app**

Site em React (Vite), em azul: no topo um monograma "ND" em vidro feito em código
(three.js + React Three Fiber) com folhas de papel que se desfazem num fluxo de dados;
no "Sobre" entra o avatar 3D. Tem ainda um estudo de caso da APTL com comparador
antes/depois, uma consola navegável e um botão de WhatsApp que diz de onde veio a visita.

## Correr localmente
```
npm install
npm run dev        # abre em http://localhost:5173
```

## Publicar
```
npm run build      # gera a pasta dist/
```
A pasta `dist/` é um site estático: pode ir para GitHub Pages, Vercel ou Netlify.
No GitHub Pages, envie o conteúdo de `dist/` para a branch `gh-pages`
(ou use a action "Deploy static content to Pages" apontada para `dist`).

## Onde mexer
| O quê | Ficheiro |
|---|---|
| Todo o texto do CV (PT e EN) | `src/data/content.js` |
| Contactos | `CONTACT` em `src/data/content.js` |
| Tecnologias das faixas infinitas | `ROW_A` / `ROW_B` em `src/components/Middle.jsx` |
| Logótipos disponíveis | `scripts/build-logos.cjs` (depois `npm run logos`) |
| Avatar: cores, óculos, cabelo | `src/scene/Avatar.jsx` |
| Fundo de dados (partículas) | `src/scene/DataField.jsx` |
| Enquadramento da câmara | `src/scene/Scene.jsx` |
| Cores e tipografia | variáveis no topo de `src/styles.css` |
| Monograma 3D (forma, vidro, reacção ao cursor) | `src/scene/Monogram.jsx` |
| Folhas de papel do topo | `src/scene/Papers.jsx` |
| Estudo de caso APTL | `src/components/CaseStudy.jsx` (textos em `caseStudy`, em `content.js`) |
| Consola (comandos) | `src/components/Terminal.jsx` |
| Mensagens de WhatsApp por origem | `wa` em `content.js` e `src/whatsapp.js` |
| Imagens próprias (logótipo, favicon, partilha, banner) | `public/brand/` |

## Links com origem (?ref=)
Acrescente `?ref=nome` ao link do portfólio e a mensagem de WhatsApp sai já escrita
com essa origem, por exemplo no rodapé da APTL:
`https://nelsondalva.web.app/?ref=aptl` → "Olá Nelson, vi a plataforma da APTL… (via aptl)".
Há mensagens próprias para `aptl` e `linkedin`; qualquer outro nome usa a mensagem geral.
A origem também é adivinhada pela página de onde a pessoa veio (aptluanda.ao, linkedin.com).

## Créditos
Logótipos: Iconify "logos" (CC0) e Simple Icons (CC0). Tipos: Archivo, IBM Plex (SIL OFL).

## Publicar no Firebase Hosting (nelsondalva.web.app)
1. Instalar a CLI e entrar com a conta Google:
   ```
   npm install -g firebase-tools
   firebase login
   ```
2. O site `nelsondalva` (https://nelsondalva.web.app) vive no projecto Firebase `nelson-dalva`;
   o `.firebaserc` e o campo `site` do `firebase.json` já apontam para lá. Só para um projecto novo:
   ```
   firebase projects:create nelson-dalva --display-name "Nelson Dalva"
   ```
   Se o ID já estiver ocupado, use outro (ex.: `nelson-dalva-cv`) e troque-o também em `.firebaserc`.
3. Publicar:
   ```
   npm install
   npm run deploy
   ```
O endereço final aparece no fim do comando: `https://<id>.web.app`.

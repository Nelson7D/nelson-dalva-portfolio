# Portfólio de Nelson Dalva

Site publicado: **https://nelson-dalva.web.app**

Site em React (Vite) com um avatar 3D feito em código (three.js + React Three Fiber),
um fundo de dados animado em WebGL e animações de scroll com Motion.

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

## Créditos
Logótipos: Iconify "logos" (CC0) e Simple Icons (CC0). Tipos: Archivo, IBM Plex (SIL OFL).

## Publicar no Firebase Hosting (nelson-dalva.web.app)
1. Instalar a CLI e entrar com a conta Google:
   ```
   npm install -g firebase-tools
   firebase login
   ```
2. Criar o projecto com o ID `nelson-dalva` (fica em https://nelson-dalva.web.app):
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

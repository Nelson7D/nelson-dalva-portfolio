// Gera src/data/logos.js só com os logótipos usados (iconify "logos" + simple-icons)
const L = require('@iconify-json/logos/icons.json');
const S = require('simple-icons');
const want = {
  python: ['logos','python','Python'], pandas: ['logos','pandas-icon','pandas'], numpy: ['logos','numpy','NumPy'],
  sklearn: ['si','siScikitlearn','scikit-learn'], jupyter: ['logos','jupyter','Jupyter'], colab: ['si','siGooglecolab','Google Colab'],
  postgresql: ['logos','postgresql','PostgreSQL'], mysql: ['logos','mysql-icon','MySQL'], supabase: ['logos','supabase-icon','Supabase'],
  powerbi: ['logos','microsoft-power-bi','Power BI'], d365: ['logos','microsoft-icon','Dynamics 365'],
  claude: ['logos','claude-icon','Claude'], n8n: ['logos','n8n-icon','n8n'], whatsapp: ['logos','whatsapp-icon','WhatsApp API'],
  docker: ['logos','docker-icon','Docker'], nextjs: ['logos','nextjs-icon','Next.js'], react: ['logos','react','React'],
  typescript: ['logos','typescript-icon','TypeScript'], javascript: ['logos','javascript','JavaScript'], tailwind: ['logos','tailwindcss-icon','Tailwind CSS'],
  django: ['logos','django-icon','Django'], flask: ['logos','flask','Flask'], spring: ['logos','spring-icon','Spring Boot'], java: ['logos','java','Java'],
  git: ['logos','git-icon','Git'], linkedin: ['logos','linkedin-icon','LinkedIn'], github: ['logos','github-icon','GitHub'], vercel: ['logos','vercel-icon','Vercel'], asana: ['logos','asana-icon','Asana'],
};
const out = {};
for (const [k, [src, id, label]] of Object.entries(want)) {
  if (src === 'logos') {
    const ic = L.icons[id]; if (!ic) throw new Error('missing ' + id);
    out[k] = { label, w: ic.width || L.width || 256, h: ic.height || L.height || 256, body: ic.body };
  } else {
    const ic = S[id]; if (!ic) throw new Error('missing ' + id);
    out[k] = { label, w: 24, h: 24, body: `<path fill="#${ic.hex}" d="${ic.path}"/>` };
  }
}
require('fs').writeFileSync('src/data/logos.js', '// Gerado por scripts/build-logos.cjs — logótipos oficiais (Iconify "logos", CC0; Simple Icons, CC0)\nexport const LOGOS = ' + JSON.stringify(out, null, 1) + ';\n');
console.log(Object.keys(out).length, 'logos');

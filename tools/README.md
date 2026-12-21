# Herramientas (no se publican)

## `fa-subset.js`: íconos de Font Awesome

`public/assets/css/site.css` y `public/assets/fonts/fa-*-subset.woff2` solo traen los íconos que usan las páginas y `main.js` (Font Awesome Free 6.2.1: solid, regular y brands). Si agregas un ícono `fa-…` nuevo, regenera el subconjunto:

```bash
mkdir -p /tmp/fa && cd /tmp/fa && npm i subset-font@2
curl -sLo fa.tgz https://registry.npmjs.org/@fortawesome/fontawesome-free/-/fontawesome-free-6.2.1.tgz && tar xzf fa.tgz
cd ~/projects/LandingKerPet
NODE_PATH=/tmp/fa/node_modules node tools/fa-subset.js /tmp/fa/package/css/all.min.css /tmp/fa/package/webfonts public/assets/fonts /tmp/fa/fa.css AAAAMMDD \
  public/index.html public/privacidad/index.html public/404.html public/assets/js/main.js
```

- `AAAAMMDD` es la versión nueva (`?v=`) de las fuentes.
- Luego reemplaza el bloque "Font Awesome (subconjunto)" al final de `public/assets/css/site.css` por el contenido de `/tmp/fa/fa.css`, y sube el `?v=` de `site.css` en todas las páginas.
- Si el ícono es de marca, agrégalo también al conjunto `brands` del script.
- Si una página nueva usa íconos, agrégala a la lista de archivos.

Otra opción, para uno o dos íconos: usar un SVG en línea.

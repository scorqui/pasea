#!/bin/bash
# monta11.sh carpeta_zonas(js) salida : genera salida/descarga (index.html y un HTML por zona) y salida/sitio (index.html que carga zonas/<id>.js)
set -e
A=$(cd "$(dirname "$0")"; pwd); M=${NM:-$HOME/w/npm/node_modules}; ZJ=${1:-$HOME/w/out/v11/zonas}; O=${2:-$HOME/w/out/v11}
NODE_PATH=$M $M/.bin/esbuild "$A/app.js" --bundle --minify --format=esm --target=es2020 --charset=utf8 --outfile=/tmp/pasea11.js --log-level=warning
python3 "$A/monta11.py" "$A" "$ZJ" "$O" /tmp/pasea11.js "${RES:-$HOME/w/zp/resumen.json}"

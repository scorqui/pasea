#!/bin/bash
# prepara_zona y entorno de una zona ya configurada
cd /root/w; python3 py/prepara_zona.py tmpz/cfg/$1.json zp/$1.json > /tmp/prep_$1.log 2>&1; tail -2 /tmp/prep_$1.log
D=$(python3 -c "import json;print(json.load(open('tmpz/cfg/$1.json'))['datos'])"); python3 py/entorno.py $D zp/$1.json zp/$1_entorno.json

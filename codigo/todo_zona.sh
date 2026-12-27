#!/bin/bash
# suelo, árboles y paquete de una zona
cd /root/w/py; python3 suelo_zona.py $1 && python3 limpia_pasos.py $1 && python3 arb_zona.py $1 && python3 pack_zona.py $1

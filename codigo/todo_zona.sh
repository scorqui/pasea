#!/bin/bash
# suelo, árboles, calle (plantas y muros) y paquete de una zona
cd /root/w/py; python3 suelo_zona.py $1 && python3 limpia_pasos.py $1 && python3 arb_zona.py $1 && python3 calle_zona.py $1 && python3 webp.py $1 && python3 pack_zona.py $1

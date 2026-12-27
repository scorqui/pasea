import sys
from PIL import Image
for z in sys.argv[1:]:
    g=f'/root/w/g/{z}/';Image.open(g+'suelo_foto.jpg').save(g+'suelo_foto.webp',quality=32,method=2)

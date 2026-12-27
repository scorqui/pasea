"""Árboles por zona: 1 palmera (forma en la foto, revisadas a mano), 2 drago (OSM), 0 frondosa. Uso: arb_zona.py zona -> g/zona/arb.json"""
import json,gzip,math,sys,os,numpy as np
from collections import Counter
def n(s):
    o=[]
    for t in s.split():
        a,_,b=t.partition('-');o+=range(int(a),int(b or a)+1)
    return o
SI={
'puertorosario':'0-126 128-151 153-157 159 161-170 172-174 176 177 183 186 187 191 193-196 201 202 210 213 217 221 226',
'meridiano':'0-92 94-103 105-109 111-126 128-135 137 139-144 147-150 153-163 166-176 179 180 182 183 185-187 189 192 194 195 198 199 202-206 208 209 214 217 218 220-223 225-230 237 238 240 241 243 245 250-254 263 267 275 279 280 284 285 287 298 302 303 312 315 318',
'santacruzpalma':'0-140 142-144 146-151 153-155 157',
'sansebastian':'0-150 152-157 159 161-178 183 186 187 190-194 196-200 203-206 208 210 211',
'losllanos':'0-35 39 41-57 59 61 63 64 66 68-70 72 73 75-78 81 82 86 89 94 105 106 109 115 122 128',
'valverde':'0-14 16-34 36-56 58 60-62 66 68 76 80 89 92 127 131 172',
'cuesta':'0-62 64-128 130-134 136-138 140-143 145-147 149 150 152-154 158-160 163-165 167 168 170 171 173 175-180 183-185 187 188 190-193 199 200 202 204 211 214 215 217 218 222 224 225 230 232 235 246 251 257 258 265 272',
'santacruz':'0-147 149-188 190-207 209 211 212 214-217 220 221 223-227 230-233 235 236 238 240 245 251 252 256 259-261 263 265 267-270 273 275 279 280 282 288 290 292 302 304 306 319',
'vecindario':'0-115 117 119 121-126 128-130 132-142 145 148 150 152-154 157 159 160 162 164-167 169 173 174 178 179 182 184 186 187 190 193 199 203 205-207',
'arrecife':'0-105 107-149 151-154 156-159 161-167 169-172 174-183 187-190 193-195 197 198 200-202 205-207 211 213 215 218-220 222 225 226 228-232 236 238 240 243 246 249 255 257 260 261 265 266',
'schamann':'0-105 107-114 116 117 119-138 140-151 153-160 162-169 171 172 174-180 182-184 186-190 192-198 200-207 209 210 212-218 220-222 225-231 233-237 239-242 246 250-252 254 257 260 264-269 271 273 275 281-283 290 293 297 298 303 305 307 309-312 315 316 324 326 328 329 337 340 360 361 363 367 372 379 383 387 388 390 393 402-404 409 413 415 425 428 435 437 438 443 450 461 462 476 478 495 505 507 510 513 517-519 533 535 536 538 544 548',
'cristianos':'1-97 99-152 154-202 204-219 221-234 236-247 249-252 254 255 257 258 260-271 273 275-281 283 284 287-290 292 293 295-297 299 300 302-312 314-317 319 323 326-331 333 335-338 341 342 344 345 347 348 350 353 354 356 358 359 361 364 365 367 369-371 373 374 376 379 381-383 385-388 393 394 396 398 400 401 406 407 409 411 413 414 416-418 424-427 429-432 435 439 441-443 447 449 451-454 456 460 468 469 484 487 491 497 499 500 506 508 513 517'}
z=sys.argv[1];g=f'/root/w/g/{z}/';Z=json.load(open(f'/root/w/zp/{z}.json'));A=Z['arboles'];S=json.load(open(g+'tipos.json'));C=json.load(open(g+'cand.json'));O=Z['origen'];K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]))
T=[0]*len(A);P=[[a[0],a[1]] for a in A];fuera=set();pal=[]
for k in n(SI[z]):
    i,x,y=C[k][:3]
    q_=min(range(len(A)),key=lambda j:(A[j][0]-x)**2+(A[j][1]-y)**2)
    if z in('puertorosario','santacruzpalma'):i=q_ # la zona se rehízo después de buscar las palmeras
    if T[i]==0 and all((x-a)**2+(y-b)**2>9 for a,b in pal):pal.append((x,y));T[i]=1;P[i]=[round(x,1),round(y,1)]
extra=[]
for f in (json.load(gzip.open(g+'osm.geojson.gz'))['features'] if os.path.exists(g+'osm.geojson.gz') else []):
    p=f['properties']
    if p.get('natural')!='tree' or f['geometry']['type']!='Point':continue
    s=' '.join(str(p.get(k) or '') for k in('species','genus','species:es','taxon','leaf_type','name','species:en')).lower()
    t=2 if 'dracaena' in s or 'drago' in s else 1 if any(w in s for w in('phoenix','washingtonia','palm','roystonea','syagrus','cocos')) else 0
    if not t:continue
    c=f['geometry']['coordinates'];x,y=(c[0]-O[0])*K*c0-Z['centro'][0],(c[1]-O[1])*K-Z['centro'][1]
    if max(abs(x),abs(y))>795:continue
    d,i=min((math.hypot(a[0]-x,a[1]-y),i) for i,a in enumerate(P))
    if d>4:extra.append([round(x,1),round(y,1),5. if t==2 else 7.,2.4 if t==2 else 3.4,t,None]);P.append([x,y]);T.append(t)
    elif i<len(A) and T[i]!=1:T[i]=t
for i,a in enumerate(A):
    if T[i]==0 and any((a[0]-x)**2+(a[1]-y)**2<7 for x,y in pal):fuera.add(i)
R=[]
for i,a in enumerate(A):
    if i in fuera:continue
    h,r=a[2],a[3]
    if T[i]==1:h=max([h]+[A[j][2] for j in fuera if (A[j][0]-P[i][0])**2+(A[j][1]-P[i][1])**2<7]);r=min(4.3,max(3.1,r*.8))
    R.append([P[i][0],P[i][1],round(h,1),round(r,1),T[i],S[i][3]])
R+=extra;json.dump(R,open(g+'arb.json','w'),separators=(',',':'));print(z,len(A),len(R),dict(Counter(r[4] for r in R)),'fuera',len(fuera),'añadidos OSM',len(extra))

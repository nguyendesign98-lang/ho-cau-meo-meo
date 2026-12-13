# Cắt 9 con cá từ fish-sheet.png: gán từng mảng hình liền khối cho ô chứa trọng tâm của nó,
# nên vây cá ô bên cạnh lấn sang sẽ không bị dính vào.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,out=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA'); a=np.array(im); H,W=a.shape[:2]
lab,n=ndimage.label(a[:,:,3]>8)
cent=ndimage.center_of_mass(np.ones_like(lab),lab,range(1,n+1))
area=ndimage.sum(np.ones_like(lab),lab,range(1,n+1))
ids=['bong','vang','ro','thu','noc','koi','he','map','rong']
for i,id in enumerate(ids):
    cx,cy=i%3,i//3
    keep=[k+1 for k,(y,x) in enumerate(cent) if int(x*3//W)==cx and int(y*3//H)==cy and area[k]>30]
    m=np.isin(lab,keep); b=a.copy(); b[:,:,3]=np.where(m,b[:,:,3],0)
    ys,xs=np.where(m); p=6
    box=(max(0,xs.min()-p),max(0,ys.min()-p),min(W,xs.max()+p+1),min(H,ys.max()+p+1))
    Image.fromarray(b).crop(box).save(f'{out}/{id}.webp','WEBP',quality=90,method=4)
    print(id,box,len(keep))

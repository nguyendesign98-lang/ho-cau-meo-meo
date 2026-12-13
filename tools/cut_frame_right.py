# Tách frame-right.png thành tán lá (trên) và bụi lau sậy (dưới) theo mảng hình liền khối
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,out=sys.argv[1],sys.argv[2]
a=np.array(Image.open(src).convert('RGBA')); H,W=a.shape[:2]
lab,n=ndimage.label(a[:,:,3]>8)
idx=range(1,n+1); cen=ndimage.center_of_mass(np.ones_like(lab),lab,idx); area=ndimage.sum(np.ones_like(lab),lab,idx)
big=max(range(n),key=lambda k:area[k] if cen[k][0]<H*.4 else 0)+1  # cụm lá lớn nhất ở phía trên
sl=ndimage.find_objects(lab)
top=[k+1 for k in range(n) if area[k]>20 and (k+1==big or (cen[k][0]<H*.4 and sl[k][0].stop<H*.36))]
for name,keep in (('leaves',top),('reeds',[k+1 for k in range(n) if (k+1) not in top and area[k]>20])):
    m=np.isin(lab,keep); b=a.copy(); b[:,:,3]=np.where(m,b[:,:,3],0); ys,xs=np.where(m); p=4
    box=(max(0,xs.min()-p),max(0,ys.min()-p),min(W,xs.max()+p+1),min(H,ys.max()+p+1))
    Image.fromarray(b).crop(box).save(f'{out}/{name}.webp','WEBP',quality=88,method=4); print(name,box,len(keep))

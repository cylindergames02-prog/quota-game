# Crate boards: eight single boards cut out of two Poly Haven (CC0) plank scans, one per 128 px strip.
# usage: python3 -I tools/planks.py <folder with *_c.jpg, *_n.jpg, *_a.jpg> <out dir>
import sys,numpy as np
from PIL import Image
D,O=sys.argv[1:3];S=128
L=lambda n:np.asarray(Image.open(f'{D}/{n}.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS),dtype=np.float32)/255
B=[('wood_planks',0,139),('wood_planks',139,256),('wood_planks',256,380),('wood_planks',380,484),('wood_planks',713,817),('brown_planks_09',219,348),('brown_planks_09',348,459),('brown_planks_09',459,657)]
c=np.zeros((S*8,1024,3),np.float32);n=c.copy();cache={}
rs=lambda a:np.dstack([np.asarray(Image.fromarray(a[...,k]).resize((1024,S),Image.LANCZOS)) for k in range(3)])
for i,(f,a,b) in enumerate(B):
    C,N,A=cache.setdefault(f,[L(f+s) for s in('_c','_n','_a')]);a+=9;b-=9
    col=rs(C[a:b].copy());m=col.reshape(-1,3).mean(0);col=np.clip(m+(col-m)*1.25,0,1)
    # one common brightness; the game tints each crate
    l=col@np.array([.3,.59,.11],np.float32);col*=.50/l.mean();g=(col@np.array([.3,.59,.11],np.float32))[...,None];col=g+(col-g)*(.92 if i<5 else 1.25)
    e=np.minimum(np.arange(S),S-1-np.arange(S))[:,None,None].astype(np.float32);col*=1-.45*np.exp(-(e/3.2)**2)
    nor=rs(N[a:b].copy());ro=rs(A[a:b].copy())[...,1]
    c[i*S:(i+1)*S]=col;n[i*S:(i+1)*S]=np.dstack([nor[...,0],nor[...,1],np.clip(ro*.9+.1,0,1)])
Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(f'{O}/plank_c.jpg',quality=88,optimize=True)
Image.fromarray((np.clip(n,0,1)*255).astype('uint8')).save(f'{O}/plank_n.jpg',quality=86,subsampling=0,optimize=True)

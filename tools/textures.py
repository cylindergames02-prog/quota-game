# Level surfaces. Poly Haven (CC0) 1k scans -> <name>_c (colour) and <name>_n (R,G = normal xy, B = roughness)
# usage: python3 -I tools/textures.py <diff dir> <nor/arm dir> <out dir>
import sys,numpy as np
from PIL import Image,ImageFilter
D,Q,O=sys.argv[1:4];N=1024
def im(p): return np.asarray(Image.open(p).convert('RGB').resize((N,N),Image.LANCZOS),dtype=np.float32)/255
def blur(a,r):
    p=int(r*3);b=np.pad(a,((p,p),(p,p),(0,0)),'wrap')if a.ndim==3 else np.pad(a,p,'wrap')
    f=lambda x:np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),dtype=np.float32)/255
    return f(b)[p:-p,p:-p]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def save(n,c,nor,ro,alpha=None):
    c=np.clip(c,0,1)
    if alpha is not None: Image.fromarray((np.dstack([c,.5+.5*np.clip(alpha,0,1)])*255).astype('uint8')).save(f'{O}/{n}_c.webp',quality=88,method=6)
    else: Image.fromarray((c*255).astype('uint8')).save(f'{O}/{n}_c.jpg',quality=86,optimize=True)
    Image.fromarray((np.clip(np.dstack([nor[...,0],nor[...,1],ro]),0,1)*255).astype('uint8')).save(f'{O}/{n}_n.jpg',quality=84,subsampling=0,optimize=True)
lum=lambda c:c@np.array([.3,.59,.11],dtype=np.float32)
def scan(n,src,flat=0,sat=1,gain=1):
    c=im(f'{D}/{src}.jpg');nor=im(f'{Q}/{src}_nor_gl.jpg');arm=im(f'{Q}/{src}_arm.jpg')
    if flat: # remove large light/dark patches so that the tiling does not show
        l=blur(lum(c),60);c=c*(1-flat+flat*l.mean()/np.maximum(l,.02))[...,None]
    g=lum(c)[...,None];c=(g+(c-g)*sat)*gain
    save(n,c*(.6+.4*arm[...,:1]),nor,arm[...,1]);print(n,'mean',c.reshape(-1,3).mean(0).round(3),'rough',arm[...,1].mean().round(2))
scan('conc','concrete_floor_worn_001',.5,.9,1.25);scan('dirty','dirty_concrete',.35,.85,.92);scan('hangar','hangar_concrete_floor',.6,.9,1.5);scan('wall','concrete_wall_008',.5,.75,.95)
scan('green','painted_concrete',.25,.95);scan('plate','metal_plate',.7,.35,1.5);scan('corr','corrugated_iron_02',.3,.7,1);scan('wood','weathered_brown_planks',.4,.8,1.35)
# tintable paint: alpha = how much of the texel is paint; paint is stored as grey detail around 0.8
c=im(f'{D}/green_metal_rust.jpg');nor=im(f'{Q}/green_metal_rust_nor_gl.jpg');arm=im(f'{Q}/green_metal_rust_arm.jpg')
rust=ss(-.01,.09,c[...,0]-c[...,1]*.86);l=lum(c);det=np.clip(l/np.maximum(blur(l,40),.03),.4,1.35)*.8
save('steel',det[...,None]*(1-rust[...,None])+c*1.2*rust[...,None],nor,np.clip(arm[...,1]*.9+rust*.25,0,1),1-rust);print('steel paint',1-rust.mean(),arm[...,1].mean())
c=im(f'{D}/rusty_metal_04.jpg');nor=im(f'{Q}/rusty_metal_04_nor_gl.jpg');arm=im(f'{Q}/rusty_metal_04_arm.jpg')
paint=ss(-.03,.07,c[...,2]-c[...,0]*.8);l=lum(c);det=np.clip(l/.52,.5,1.25)*.8
save('rust',det[...,None]*paint[...,None]+c*(1-paint[...,None])*1.1,nor,np.clip(arm[...,1]*(1-paint*.35),0,1),paint);print('rust paint',paint.mean())
# cardboard, 0.8 m a tile
R=np.random.default_rng(4)
def fbm(fx,fy,o):
    s=np.zeros((N,N),np.float32);a=.5;t=0
    for k in range(o):
        x,y=min(N,fx<<k),min(N,fy<<k);g=R.random((y,x),dtype=np.float32);g=np.pad(g,2,'wrap');im_=Image.fromarray(g).resize((int(N/x*(x+4)),int(N/y*(y+4))),Image.BICUBIC);px,py=int(N/x*2),int(N/y*2)
        s+=a*np.asarray(im_)[py:py+N,px:px+N];t+=a;a*=.5
    return s/t
def height2nor(h,k): 
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;q=1/np.sqrt(dx*dx+dy*dy+1);return np.dstack([-dx*q*.5+.5,dy*q*.5+.5,q])
big=fbm(3,3,5);fib=fbm(256,48,3);fine=fbm(300,300,2);fl=.5+.5*np.cos(np.arange(N)/N*2*np.pi*112)[None,:]*np.ones((N,1),np.float32);cr=ss(.02,0,np.abs(fbm(4,5,5)-.5))*ss(.52,.62,fbm(3,3,3))
v=1+(big-.5)*.22+(fib-.5)*.16+(fine-.5)*.1-fl*.022-cr*.07
speck=(R.random((N,N))>.9985).astype(np.float32);speck=blur(speck,.8)*2
card=np.array([.60,.445,.285])[None,None]*v[...,None]*(1-speck[...,None]*.5)
save('card',card,height2nor(fl*.05+big*1.2+fib*.10+cr*.5,2.2),np.clip(.86+(fib-.5)*.2-ss(.55,.7,big)*.08,0,1))
# bar grating 0.6 m a tile (bars 30 mm, cross rods 100 mm)
y,x=np.mgrid[0:N,0:N];p=N/20;q=N/6;bar=np.abs((x%p)-p/2)/(p/2);rod=np.abs((y%q)-q/2)/(q/2);b=ss(.80,.72,1-bar+.0) if 0 else (bar>.74).astype(np.float32);r=(rod>.90).astype(np.float32);b=blur(b,.8);r=blur(r,.8);solid=np.maximum(b,r*.92)
n1=fbm(6,6,5);met=.42+(n1-.5)*.4+(fine-.5)*.15;ru=ss(.56,.72,fbm(5,5,5))[...,None]
c=(np.dstack([met,met*.98,met*.95])*(1-ru)+np.array([.30,.17,.09])*ru)*solid[...,None]+.012*(1-solid[...,None])
save('grate',c,height2nor(solid,2.5),np.clip(.42+ru[...,0]*.4+(n1-.5)*.4,0,1)*solid+(1-solid),solid)

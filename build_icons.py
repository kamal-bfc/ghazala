from PIL import Image
import numpy as np, os
SRC='logo-source.jpg'
im=Image.open(SRC).convert('RGB')
a=np.asarray(im).astype(np.float32)/255.0
bg=np.array([249,250,245],dtype=np.float32)/255.0
luma=a[...,0]*0.299+a[...,1]*0.587+a[...,2]*0.114
bgl=float(bg[0]*0.299+bg[1]*0.587+bg[2]*0.114)
alpha=np.clip((bgl-luma)/max(1e-6,(bgl-0.30)),0,1)
alpha=np.clip((alpha-0.06)/0.94,0,1)**0.85
mask=Image.fromarray((alpha*255).astype(np.uint8),'L')
bbox=mask.point(lambda v:255 if v>10 else 0).getbbox()
pad=6
bbox=(max(0,bbox[0]-pad),max(0,bbox[1]-pad),min(im.size[0],bbox[2]+pad),min(im.size[1],bbox[3]+pad))
art=im.crop(bbox)
m=mask.crop(bbox)
rows=np.asarray(m).astype(np.float32).sum(axis=1)
empty=rows<0.6
# cut just above the first wide gap after the Arabic word (the tagline starts there)
gaps=[];start=None
for i,e in enumerate(empty):
    if e and start is None: start=i
    if not e and start is not None:
        if i-start>6: gaps.append((start,i))
        start=None
cut=gaps[0][0] if gaps else art.size[1]
mark=art.crop((0,0,art.size[0],cut))
CREAM=(249,250,245)
def compose(img,size,fill):
    c=Image.new('RGB',(size,size),CREAM)
    w,h=img.size; t=int(size*fill); sc=min(t/w,t/h)
    r=img.resize((max(1,int(w*sc)),max(1,int(h*sc))),Image.LANCZOS)
    c.paste(r,((size-r.size[0])//2,(size-r.size[1])//2))
    return c
compose(mark,192,0.82).save('icon-192.png',optimize=True)
compose(mark,512,0.82).save('icon-512.png',optimize=True)
compose(mark,512,0.60).save('icon-maskable-512.png',optimize=True)
compose(mark,180,0.82).save('apple-touch-icon-180.png',optimize=True)
w=520; h=int(art.size[1]*w/art.size[0])
art.resize((w,h),Image.LANCZOS).save('splash-logo.jpg',quality=86,optimize=True,progressive=True)
mw=260; mh=int(m.size[1]*mw/m.size[0])
mm=m.resize((mw,mh),Image.LANCZOS)
rgba=Image.new('RGBA',(mw,mh),(255,255,255,255)); rgba.putalpha(mm)
rgba.quantize(colors=64,method=Image.FASTOCTREE).save('splash-mask.png',optimize=True)
for f in ('icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon-180.png','splash-logo.jpg','splash-mask.png'):
    print(f, Image.open(f).size, os.path.getsize(f))

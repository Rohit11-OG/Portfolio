import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');w,h=im.size;a=np.asarray(im).astype(float)/255
hi=np.clip((a.max(2,keepdims=True)-.8)/.2,0,1)*a;H=Image.fromarray((hi*255).astype('uint8'))
g=sum(np.asarray(H.filter(ImageFilter.GaussianBlur(w*k))).astype(float)/255*q for k,q in((.004,.22),(.014,.2),(.04,.16)))
o=1-(1-a)*(1-np.clip(g,0,1));y,x=np.mgrid[0:h,0:w];d=((x/w-.5)**2+(y/h-.5)**2)[...,None];o*=1-.75*d
o+=np.random.default_rng(1).normal(0,.006,(h,w,1));Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).save(sys.argv[2])

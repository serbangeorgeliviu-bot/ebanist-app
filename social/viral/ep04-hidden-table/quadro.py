# tabloul: forme simple, pictate din cod
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
s=1600; im=Image.new("RGB",(s,s),"#e6dcc8"); d=ImageDraw.Draw(im)
d.rectangle((0,1020,s,s),fill="#26423a"); d.ellipse((560,240,1200,880),fill="#b5482a"); d.pieslice((-300,700,900,1900),180,360,fill="#d39a4a"); d.pieslice((760,860,1960,2060),180,360,fill="#6f7f63"); d.rectangle((150,180,190,900),fill="#26282b"); d.arc((60,80,1540,1560),200,330,fill="#26282b",width=14)
a=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2))).astype(float); r=np.random.default_rng(3); n=np.asarray(Image.fromarray((r.random((200,200))*255).astype("uint8")).resize((s,s),3)).astype(float)/255-.5; a+=n[...,None]*16+r.normal(0,3,(s,s,1))
Image.fromarray(np.clip(a,0,255).astype("uint8")).save(sys.argv[1])

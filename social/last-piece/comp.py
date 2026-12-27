import sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H,F=1080,1920,30; T=21.8
def L(p): return Image.open(p).convert("RGB")
FN=ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",84); FS=ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-SemiBold.otf",40)
gap=L("gap.jpg").resize((W,H),3); full=L("full.jpg").resize((W,H),3)
icon=Image.open("/home/user/ebanist-app/app/icons/icon-192.png").convert("RGBA").resize((84,84),3)
def fr(k,t): return L(f"f{k}/{min(240,max(1,int(round(t*24))+1)):04d}.jpg")
def pw(t,pts):
    for (a,x),(b,y) in zip(pts,pts[1:]):
        if t<=b: return x+(y-x)*max(0,(t-a)/(b-a))
    return pts[-1][1]
ss=lambda x:(lambda k:k*k*(3-2*k))(min(1,max(0,x)))
def zoom(im,s,cx=540,cy=960):
    if s<=1.0005: return im
    w,h=W/s,H/s; x=min(W-w,max(0,cx-w/2)); y=min(H-h,max(0,cy-h/2)); return im.resize((W,H),3,box=(x,y,x+w,y+h))
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
def add(im,glow): return Image.fromarray(np.clip(np.asarray(im).astype(np.float32)+glow,0,255).astype(np.uint8))
GOLD=np.array([255,196,110],np.float32)
def spot(cx,cy,sx,sy,a): return (a*np.exp(-((XX-cx)/sx)**2-((YY-cy)/sy)**2))[...,None]*GOLD
def coeffs(dst,src):
    A=[];b=[]
    for (x,y),(u,v) in zip(dst,src): A+= [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; b+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(b,float))
X0,X1,Y0,Y1=456,626,515,1396; CX,CY,D=540,960,2100
def dooropen(u):  # u secunde de la început
    th=ss(u/1.7)*math.radians(108); lt=ss(u/1.1); im=gap.copy(); w=X1-X0
    a=np.asarray(im).astype(np.float32); m=((XX>X0+3)&(XX<X1-3)&(YY>Y0+3)&(YY<Y1-3))
    core=np.exp(-((XX-540)/95)**2)*(.75+.25*np.exp(-((YY-930)/420)**2))
    lig=(np.array([255,232,185],np.float32)*core[...,None]+np.array([255,150,50],np.float32)*(1-core[...,None])*.8)
    k=(lt*m)[...,None]; a=a*(1-k)+lig*k
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    im=add(im,spot(540,955,190+240*lt,560+200*lt,.62*lt*math.sin(min(th,math.pi/2))))
    z=w*math.sin(th); sc=D/(D-z); xl=X1-w*math.cos(th)
    p=lambda x,y,s:(CX+(x-CX)*s,CY+(y-CY)*s)
    dst=[p(xl,Y0,sc),(X1,Y0),(X1,Y1),p(xl,Y1,sc)]
    if abs(dst[0][0]-X1)>4:
        srcim=full if th<math.pi/2 else full
        c=coeffs(dst,[(X0,Y0),(X1,Y0),(X1,Y1),(X0,Y1)])
        d=srcim.transform((W,H),Image.PERSPECTIVE,c,3)
        sh=1-.72*math.sin(min(th,math.pi/2)); d=d.point(lambda v:int(v*sh))
        mk=Image.new("L",(W*2,H*2),0); ImageDraw.Draw(mk).polygon([(x*2,y*2) for x,y in dst],fill=255); im.paste(d,(0,0),mk.resize((W,H),3))
        ImageDraw.Draw(im).line([dst[0],dst[3]],fill=(255,205,130),width=5)
    if u>1.9:
        q=(u-1.9)/.9; im=zoom(im,1+5*q**2.6,540,930); im=add(im,np.ones((H,W,1),np.float32)*GOLD*(q**3)*.9)
    return im
def app(t):
    a=L(f"fa/{min(78,int(t*30)+1):04d}.jpg"); im=Image.new("RGB",(W,H)); im.paste(a.crop((0,0,W,6)).resize((W,190)),(0,0)); im.paste(a,(0,188)); return im
def base(t):
    if t<5.2:
        s=pw(t,[(0,.5),(1.4,1.9),(2.1,3.45),(5.2,8.1)]); im=fr(1,s)
        z=1.36 if s<3.45 else 1+.36*(1-ss((s-3.45)/1.1)); return zoom(im,z,540,959)
    if t<7.8: return fr(2,pw(t,[(5.2,7.2),(7.8,3.7)]))
    if t<10.2: return app(t-7.8)
    if t<12.05: return fr(2,pw(t,[(10.2,3.7),(12.05,1.3)]))
    if t<13.0: return zoom(gap,1+.05*ss((t-12.05)/.95),540,955)
    if t<13.6:
        q=(t-13)/.6; im=zoom(gap,1.05-.05*ss(q)); x=1040-475*q; y=40+540*q*q; r=3+26*q
        g=spot(x,y,r*(1+5*q**4),r*(1-.45*q),1.6)
        for i in range(1,9): g=g+spot(x+475*.035*i,y-1080*q*.035*i,r*.6,r*.6,.5*(1-i/9))
        return add(im,g)
    if t<18.3:
        s=pw(t,[(13.6,8.72),(15.8,6.0),(17.85,3.7),(18.3,1.95)]); im=fr(3,s)
        if t<13.85: im=add(im,spot(565,580,330,30,1.1*(1-(t-13.6)/.25)))
        return im
    if t<19.0:
        u=t-18.3; im=Image.blend(fr(3,1.95),full,min(1,u/.12)); r=u*2100
        d=np.hypot(XX-540,YY-955); g=(np.exp(-((d-r)/110)**2)*.55*(1-u/.7)+.55*math.exp(-u/.09))[...,None]*GOLD
        z=1+.035*math.exp(-u/.12)*abs(math.cos(u*40)); return zoom(add(im,g),z)
    return dooropen(t-19.0)
def text(im,t,a,b,lines,y,font=FN,col=(255,255,255)):
    if not a<=t<b: return im
    k=min(1,(t-a)/.18 if a>0 else 1,(b-t)/.15); lay=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    sh=Image.new("L",(W,H),0); ds=ImageDraw.Draw(sh); yy=y+int(18*(1-ss(k)))
    for l in lines:
        ds.text((540,yy),l,font=font,fill=255,anchor="mm",stroke_width=8); d.text((540,yy),l,font=font,fill=col+(255,),anchor="mm"); yy+=int(font.size*1.16)
    sh=sh.filter(ImageFilter.GaussianBlur(16)); im=Image.composite(Image.new("RGB",(W,H)),im,sh.point(lambda v:int(min(255,v*1.1)*.75*k)))
    im.paste(lay,(0,0),lay.getchannel("A").point(lambda v:int(v*k))); return im
def frame(t):
    im=base(t)
    im=text(im,t,0,2.3,["This fell","from space."],330)
    im=text(im,t,3.0,5.1,["It wasn't alone."],330)
    im=text(im,t,7.85,10.15,["Every piece","knows its place."],1580)
    im=text(im,t,12.05,13.6,["Except one."],330)
    im=text(im,t,19.2,21.8,["Where would","YOUR door lead?"],300)
    if t>=19.5:
        k=min(1,(t-19.5)/.25,(21.8-t)/.12); w=FS.getlength("Ebanist · 3D furniture design"); x=int(540-(w+104)/2); y=1530
        lay=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay); d.rounded_rectangle((x-24,y-62,x+w+134,y+62),62,fill=(8,14,11,205)); lay.paste(icon,(x,y-42),icon); d.text((x+104,y),"Ebanist · 3D furniture design",font=FS,fill=(255,255,255,255),anchor="lm")
        im.paste(lay,(0,0),lay.getchannel("A").point(lambda v:int(v*max(0,k))))
    return im
if __name__=="__main__":
    if sys.argv[1]=="t":
        ts=[float(x) for x in sys.argv[2:]]; n=len(ts); c=8; sh=Image.new("RGB",(270*c,480*math.ceil(n/c)))
        for i,t in enumerate(ts): sh.paste(frame(t).resize((270,480)),(270*(i%c),480*(i//c)))
        sh.save("prev.png")
    else:
        w,n=int(sys.argv[1]),int(sys.argv[2])
        for i in range(w,round(T*F),n): frame(i/F).save(f"out/{i:04d}.jpg",quality=95,subsampling=0)

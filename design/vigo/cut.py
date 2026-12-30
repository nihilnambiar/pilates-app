# Cuts Vigo1.png and Vigo2.png into the parts used by src/styles/vigo.css.
# Needs numpy and pillow. Run from this folder: python3 cut.py

import numpy as np
from PIL import Image,ImageDraw,ImageFilter
A=Image.open('Vigo1.png').convert('RGBA'); B=Image.open('Vigo2.png').convert('RGBA'); W=A.size
def solid(m):  # the artwork is ~98% opaque; make it fully solid
    r,g,b,a=m.split(); return Image.merge('RGBA',(r,g,b,a.point(lambda v:min(255,round(v*255/246)))))
A,B=solid(A),solid(B)
a=np.asarray(A).astype(int); b=np.asarray(B).astype(int)
def best(box):
    x0,y0,x1,y1=box
    return min((np.abs(a[y0:y1:2,x0:x1:2,:3]-b[y0+dy:y1+dy:2,x0+dx:x1+dx:2,:3]).mean(),dx,dy) for dy in range(-5,28) for dx in range(-10,11))
nose=best((590,470,665,512)); ck=best((345,450,480,590)); cr=best((775,450,910,590))
print('nose',nose,'cheeks',ck,cr); 
for n,m,p in (('fur1',a,(627,330)),('fur2',b,(627,345)),('muz1',a,(540,570)),('muz2',b,(540,584))): print(n,m[p[1],p[0]])
def poly(p,blur=.8):
    m=Image.new('L',W,0); ImageDraw.Draw(m).polygon(p,fill=255); return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
def take(src,mask):
    o=src.copy(); o.putalpha(Image.fromarray((np.asarray(src.getchannel('A')).astype(int)*np.asarray(mask)//255).astype('uint8'))); return o
def arr(m): return np.asarray(m).astype(int)
def img(x): return Image.fromarray(np.clip(x,0,255).astype('uint8'))
chin=[(200,560),(360,602),(400,619),(440,632),(490,639),(540,642),(627,643),(715,642),(770,639),(820,633),(870,621),(900,609),(1050,560)]
headM=poly([(200,0)]+chin+[(1050,0)])
handR=[(700,600),(722,640),(727,675),(737,710),(748,745),(757,772),(770,787),(800,811),(820,823),(845,833),(870,835),(892,829),(907,818),(914,804),(913,789),(902,773),(879,759),(862,748),(838,732),(800,695),(770,655),(740,630)]
handL=[(560,600),(536,640),(531,672),(520,708),(508,745),(497,772),(470,800),(440,822),(400,840),(360,840),(325,815),(325,770),(400,725),(480,630)]
notHead=arr(headM).max()-arr(headM)
tank=arr(poly([(531,600),(529,680),(490,775),(475,826),(778,826),(767,775),(725,680),(722,600)],0))
blue=((a[...,2]>a[...,0]+5)&(tank>0)).astype(int)*255
wedge=lambda f:arr(poly([(f(x),y) for x,y in [(532,640),(530,690),(500,735),(478,790),(500,800),(560,700)]]))
wL,wR=wedge(lambda x:x),wedge(lambda x:1254-x)
grow=lambda p:arr(poly(p,0).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(.8)))
RA=grow(handR)*notHead//255*(255-blue)//255; LA=grow(handL)*notHead//255*(255-blue)//255
RT=arr(poly(handR,1))*notHead//255*(255-blue)//255
RM,LM=img(RT*(255-wR)//255),img(LA*(255-wL)//255)
edge=[(772,815),(779,845),(786,862),(789,895),(786,920),(783,950),(777,990),(770,1030)]
tailM=poly([(772,815)]+edge+[(800,1080),(1254,1080),(1254,700),(1000,725),(945,742),(912,778),(884,805),(856,832),(838,844),(800,858),(786,860)]); tailM=img(arr(tailM)*(255-RA)//255)
bodyM=img(notHead*(255-RA)//255*(255-LA)//255*(255-arr(tailM))//255 + np.minimum(RA,wR)+np.minimum(LA,wL))
OR,OR2,BR,OUT=(253,116,24,255),(245,88,18,255),(108,38,24,255),(160,45,8,255)
def under(top,paint):
    u=Image.new('RGBA',W,(0,0,0,0)); paint(ImageDraw.Draw(u)); u.alpha_composite(top); return u
def pt(d):
    d.polygon([(735,880),(800,864),(800,1010),(775,1022),(735,990)],fill=OR2)
    d.polygon([(846,846),(870,852),(902,840),(884,808)],fill=OR); d.polygon([(880,812),(894,836),(926,812),(922,797),(902,792)],fill=BR); d.polygon([(900,793),(924,800),(926,772),(914,780)],fill=OR)
    d.line([(843,846),(858,834),(884,809),(914,781)],fill=OUT,width=5)
tail=under(take(A,tailM),pt)
def pl(d): d.ellipse((500,641,576,722),fill=OR); pass
def pr(d): d.ellipse((678,641,754,722),fill=OR); pass
armL=under(take(A,LM),pl); armR=under(take(A,RM),pr)
def pb(d): d.rectangle((558,590,696,665),fill=(247,88,18,255)); d.rectangle((536,600,562,650),fill=(5,80,225,255)); d.rectangle((694,600,720,650),fill=(5,80,225,255))
body=under(take(A,bodyM),pb); head=take(A,headM)
def patch(dx,dy,ells,bl,rad):
    s=Image.new('RGBA',W,(0,0,0,0)); s.paste(B,(-dx,-dy)); m=Image.new('L',W,0); d=ImageDraw.Draw(m)
    for e in ells: d.rounded_rectangle(e,rad,fill=255)
    return take(s,m.filter(ImageFilter.GaussianBlur(bl)))
lids=patch(nose[1],nose[2],[(425,380,578,528),(676,380,829,528)],4,70)
shut=patch(nose[1],nose[2],[(556,513,698,596)],2.5,14)
F=(230,110,1140,1160)
parts=dict(tail=tail,armL=armL,armR=armR,body=body,head=head,lids=lids,shut=shut)
CW,CH=416,480
sheet=Image.new('RGBA',(CW*4,CH*2),(0,0,0,0))
for i,(k,v) in enumerate(parts.items()):
    # premultiplied resize keeps edges clean
    c=v.convert('RGBa').crop(F).resize((CW,CH),Image.LANCZOS).convert('RGBA'); sheet.paste(c,(i%4*CW,i//4*CH))
sheet.save('../../public/site/vigo.webp',quality=86,alpha_quality=90,method=6)
import os; print('webp KB',os.path.getsize('../../public/site/vigo.webp')//1024)
def rot(m,deg,p): return m.convert('RGBa').rotate(-deg,Image.BICUBIC,center=p).convert('RGBA')
def grw(m,d,p):
    k=1+abs(d)/58*.18
    return m.convert('RGBa').transform(W,Image.AFFINE,(1/k,0,p[0]*(1-1/k),0,1/k,p[1]*(1-1/k)),Image.BICUBIC).convert('RGBA')
def pose(L=0,R=0,T=0,H=0,eyes=1,mouth=1):
    o=Image.new('RGBA',W,(8,26,74,255)); o.alpha_composite(rot(tail,T,(770,940))); o.alpha_composite(rot(grw(armL,L,(538,690)),L,(538,690))); o.alpha_composite(rot(grw(armR,R,(716,690)),R,(716,690))); o.alpha_composite(body)
    h=head.copy()
    if not eyes: h.alpha_composite(lids)
    if not mouth: h.alpha_composite(shut)
    o.alpha_composite(rot(h,H,(627,620))); return o.convert('RGB').crop(F).resize((455,525))

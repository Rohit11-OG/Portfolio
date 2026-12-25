import math,random,sys,os
from PIL import Image,ImageChops,ImageDraw,ImageFont,ImageFilter
random.seed(4);O=os.path.join(sys.argv[1],'tex')
F=lambda n,s:ImageFont.truetype('C:/Windows/Fonts/'+n,s)
def grad(w,h,a,b):
    im=Image.new('RGB',(1,h))
    for y in range(h):im.putpixel((0,y),tuple(int(a[i]+(b[i]-a[i])*y/h) for i in range(3)))
    return im.resize((w,h))
# RohitOS: a screenshot of the real thing, so the monitor and the live desktop are the same picture
Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'os.webp')).convert('RGB').save(O+'/os.png')
# loss
im=Image.new('RGB',(1280,800),(9,11,20));d=ImageDraw.Draw(im)
for i in range(7):d.line((110,130+i*90,1230,130+i*90),fill=(32,38,58),width=2)
d.text((110,50),'training loss   epoch 47/50',font=F('consola.ttf',40),fill=(190,205,240))
for c,o,n in(((40,200,225),0,14),((245,140,70),-45,22)):d.line([(110+x,170+o+460*(1-math.exp(-x/250))+random.uniform(-n,n)) for x in range(0,1110,9)],fill=c,width=7)
im.save(O+'/loss.png')
def cert(n,t):
    im=Image.new('RGB',(1000,720),(238,230,210));d=ImageDraw.Draw(im);d.rectangle((34,34,966,686),outline=(165,120,45),width=8);d.rectangle((52,52,948,668),outline=(165,120,45),width=2)
    for y,s,f,z,c in((150,'Oracle Certified','segoeuib.ttf',54,(165,40,30)),(270,t,'georgiab.ttf',74,(30,30,30)),(355,'Professional','georgia.ttf',48,(60,60,60)),(490,'Rohit Mandwade','georgiai.ttf',62,(30,30,60))):d.text((500,y),s,font=F(f,z),fill=c,anchor='mm')
    d.ellipse((462,560,538,636),fill=(180,130,45));im.save(O+'/'+n)
cert('c1.png','Generative AI');cert('c2.png','Data Science')
# posters
im=Image.new('RGB',(900,1200),(224,212,186));d=ImageDraw.Draw(im);d.text((70,60),'ATTENTION\nIS ALL\nYOU NEED\n(and coffee)',font=F('ariblk.ttf',92),fill=(28,38,66),spacing=0)
for i in range(10):
    for j in range(8):
        v=math.exp(-((i-j*1.2)**2)/5)*.9+random.random()*.12;c=tuple(int(224-(224-a)*v) for a in(205,74,40));d.rectangle((75+i*75,640+j*62,143+i*75,696+j*62),fill=c)
im.save(O+'/p1.png')
im=Image.new('RGB',(900,1200),(20,30,44));d=ImageDraw.Draw(im)
for k in range(26):d.line([(x,760+k*13-190*math.exp(-((x-450+math.sin(k)*70)/ (110+k*3))**2)*abs(math.sin(k*1.7+x/90))) for x in range(90,811,6)],fill=(232,190,120),width=4)
d.text((450,190),'GRADIENT\nDESCENT',font=F('ariblk.ttf',108),fill=(236,226,204),anchor='mm',align='center',spacing=-4);d.text((450,1140),'one step at a time',font=F('georgiai.ttf',46),fill=(232,190,120),anchor='mm');im.save(O+'/p2.png')
for n,t,c in(('n1.png','hire\nme :)',(248,208,80)),('n2.png','ship\nthe demo',(246,140,120)),('n3.png','drink\nwater',(140,205,200))):
    im=Image.new('RGB',(400,400),c);ImageDraw.Draw(im).text((200,200),t,font=F('segoeprb.ttf',84),fill=(45,35,25),anchor='mm',align='center',spacing=0);im.save(O+'/'+n)
# city: hazy layers, lit floors, moon. The camera's depth of field does the blurring.
W,H=1800,2100;im=Image.new('RGB',(1,H));stops=[(0,(6,10,34)),(.45,(32,30,84)),(.62,(98,58,122)),(.74,(206,112,112)),(1,(240,160,110))]
for y in range(H):
    t=y/H;k=next(i for i in range(4) if t<=stops[i+1][0]);(p,a),(q,b)=stops[k],stops[k+1];im.putpixel((0,y),tuple(int(a[i]+(b[i]-a[i])*(t-p)/(q-p)) for i in range(3)))
im=im.resize((W,H));d=ImageDraw.Draw(im,'RGBA')
for _ in range(260):
    x,y,r=random.randrange(W),int(random.random()**1.4*H*.55),random.choice((1,1,1,2));d.ellipse((x-r,y-r,x+r,y+r),fill=(235,235,255,random.randint(70,220)))
glow=Image.new('RGB',(W,H));g=ImageDraw.Draw(glow);g.ellipse((700,640,880,820),fill=(150,150,190));glow=glow.filter(ImageFilter.GaussianBlur(70));im=ImageChops.add(im,glow);d=ImageDraw.Draw(im,'RGBA');d.ellipse((745,685,835,775),fill=(250,244,226))
for k,(base,var,body,lit,cw,ch) in enumerate(((900,230,(92,66,120),.34,7,9),(720,240,(50,42,88),.4,9,12),(500,220,(24,24,56),.42,12,15),(270,130,(10,11,28),.46,16,20))):
    x=-30
    while x<W:
        w=random.randint(90,210);h=base+random.randint(-var,var);top=H-h;d.rectangle((x,top,x+w,H),fill=body);d.rectangle((x,top,x+4,H),fill=tuple(min(255,c+26) for c in body))
        if random.random()<.5:d.rectangle((x+w*.25,top-26,x+w*.7,top),fill=body)
        if random.random()<.45:
            ax=x+w*.5;d.line((ax,top-110,ax,top),fill=body,width=5);d.ellipse((ax-6,top-118,ax+6,top-106),fill=(255,60,50))
        warm=random.random()<.75
        for y in range(top+16,H,ch+9):
            floor=random.random()
            for a in range(x+10,x+w-cw-6,cw+7):
                if random.random()<(.95 if floor<.08 else lit*.75):
                    c=random.choice(((255,196,110),(255,170,82),(255,222,160)) if warm else ((180,212,255),(210,228,255),(255,226,170)));d.rectangle((a,y,a+cw,y+ch),fill=(*c,random.randint(90,255)))
        x+=w+random.choice((2,6,14))
    haze=grad(W,H,(0,0,0),(46,26,38));im=ImageChops.add(im,haze) if k<3 else im;d=ImageDraw.Draw(im,'RGBA')
im.filter(ImageFilter.GaussianBlur(1)).save(O+'/city.png')
# book spines
for i,(t,c,s) in enumerate((('DEEP LEARNING',(34,58,92),0),('COMPUTER VISION',(120,34,28),1),('LINEAR ALGEBRA',(196,150,62),2),('ROBOTICS',(30,72,54),0),('PROBABILITY',(198,186,160),1),('AGENTS',(70,36,84),2),('PYTHON',(28,84,112),1),('STATISTICS',(150,74,34),0),('NEURAL NETS',(20,24,34),2),('OPTIMIZATION',(92,104,64),1),('TRANSFORMERS',(24,96,88),0),('REINFORCEMENT',(158,52,60),1),('LINUX',(58,62,74),2))):
    im=Image.new('RGB',(1200,190),c);d=ImageDraw.Draw(im);dark=sum(c)<430;ink=(226,186,104) if dark else (52,36,22)
    for x in((60,68,1132,1140) if s==0 else (90,110,1090,1110) if s==1 else (40,240,960,1160)):d.rectangle((x,0,x+(5 if s==0 else 9),190),fill=ink)
    if s==2:d.rectangle((250,22,950,168),outline=ink,width=4)
    n=92 if len(t)<12 else 78;d.text((600,95),t,font=F(('georgiab.ttf','segoeuib.ttf','ariblk.ttf')[s],n if s<2 else n-22),fill=ink,anchor='mm')
    px=im.load()
    for _ in range(26000):
        x,y=random.randrange(1200),random.randrange(190);v=random.randint(-14,14);px[x,y]=tuple(max(0,min(255,a+v)) for a in px[x,y])
    im.rotate(-90,expand=True).save(O+'/spine%d.png'%i)

# desk papers and phone
for n,sd in(('s1.png',1),('s2.png',2)):
    random.seed(sd);im=Image.new('RGB',(680,940),(232,226,212));d=ImageDraw.Draw(im);ink=(40,50,95)
    d.text((60,50),['Model notes','Agent loop'][sd-1],font=F('segoeprb.ttf',46),fill=ink)
    if sd==1:
        for i,l in enumerate(('lr = 3e-4, warmup','augment: blur, glare','more night images!','try smaller anchors')):d.text((60,150+i*62),'- '+l,font=F('segoepr.ttf',36),fill=ink)
        d.line((90,840,90,500),fill=ink,width=4);d.line((90,840,600,840),fill=ink,width=4);d.line([(90+x,520+300*math.exp(-x/110)) if 0 else (90+x,830-300*(1-math.exp(-x/120))) for x in range(0,480,8)],fill=(190,50,40),width=6)
    else:
        for i,l in enumerate(('plan','act','check')):
            x,y=[(340,240),(500,520),(180,520)][i];d.ellipse((x-95,y-60,x+95,y+60),outline=ink,width=5);d.text((x,y),l,font=F('segoepr.ttf',40),fill=ink,anchor='mm')
        d.line((395,295,460,462),fill=(190,50,40),width=5);d.line((400,520,280,520),fill=(190,50,40),width=5);d.line((215,462,290,295),fill=(190,50,40),width=5);d.text((60,700),'retry until QA passes',font=F('segoepr.ttf',38),fill=ink)
    im.save(O+'/'+n)
im=grad(400,850,(30,26,80),(120,50,110));d=ImageDraw.Draw(im);d.text((200,190),'23:47',font=F('segoeuil.ttf',110),fill='white',anchor='mm');d.rounded_rectangle((30,330,370,440),22,fill=(235,235,245));d.text((52,352),'Training finished',font=F('segoeuib.ttf',30),fill=(30,30,50));d.text((52,392),'Checkpoint saved',font=F('segoeui.ttf',26),fill=(70,70,90));im.save(O+'/phone.png')

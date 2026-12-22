import math,random,sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
random.seed(4);O=os.path.join(sys.argv[1],'tex')
F=lambda n,s:ImageFont.truetype('C:/Windows/Fonts/'+n,s)
def grad(w,h,a,b):
    im=Image.new('RGB',(1,h))
    for y in range(h):im.putpixel((0,y),tuple(int(a[i]+(b[i]-a[i])*y/h) for i in range(3)))
    return im.resize((w,h))
# RohitOS
im=grad(1920,1080,(18,22,58),(84,48,130));d=ImageDraw.Draw(im,'RGBA')
for i in range(16):d.line([(x,700+i*24+math.sin(x/260+i*.35)*120) for x in range(0,1921,12)],fill=(170,170,255,28+i*3),width=3)
for i,(t,c) in enumerate([('Projects',(139,92,246)),('Resume',(34,190,220)),('Experience',(240,160,40)),('Skills',(52,200,150)),('Assistant',(240,110,175))]):
    y=60+i*180;d.rounded_rectangle((70,y,170,y+100),24,fill=c);d.text((120,y+50),t[0],font=F('segoeuib.ttf',52),fill='white',anchor='mm');d.text((120,y+126),t,font=F('segoeui.ttf',28),fill='white',anchor='mm')
d.rounded_rectangle((500,240,1500,800),28,fill=(12,12,28,240),outline=(150,130,250),width=3);d.text((550,275),'Welcome to RohitOS',font=F('segoeui.ttf',34),fill=(170,180,250))
d.text((550,390),"Hi, I'm Rohit.",font=F('segoeuib.ttf',84),fill='white');d.text((550,510),'AI Engineer: vision, GenAI and agents',font=F('segoeui.ttf',42),fill=(215,210,250))
for x,t,c in((550,'Open resume',(120,85,235)),(890,'Show projects',(48,46,110))):d.rounded_rectangle((x,640,x+300,730),20,fill=c);d.text((x+150,685),t,font=F('segoeuib.ttf',36),fill='white',anchor='mm')
d.rectangle((0,1010,1920,1080),fill=(8,8,20,230));d.text((40,1045),'RohitOS',font=F('segoeuib.ttf',34),fill=(190,180,250),anchor='lm');d.text((1880,1045),'23:47',font=F('segoeui.ttf',32),fill='white',anchor='rm');im.save(O+'/os.png')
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
# city
im=grad(1200,1400,(9,16,42),(96,66,96));d=ImageDraw.Draw(im)
for k in range(3):
    x=0
    while x<1200:
        w=random.randint(70,170);h=[620,460,280][k]+random.randint(-130,150);b=[(26,30,58),(16,19,40),(8,10,22)][k];d.rectangle((x,1400-h,x+w,1400),fill=b)
        for a in range(x+9,x+w-12,19):
            for y in range(1410-h,1400,26):
                if random.random()>[.72,.62,.66][k]:d.rectangle((a,y,a+9,y+12),fill=random.choice([(255,205,120),(255,175,85),(190,215,255)]))
        x+=w+5
im.filter(ImageFilter.GaussianBlur(2.6)).save(O+'/city.png')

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

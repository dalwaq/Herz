import base64
from reportlab.pdfgen import canvas
from reportlab.lib.units import cm
from reportlab.lib.colors import Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import os
HERE=os.path.dirname(os.path.abspath(__file__))
FONT=os.path.join(HERE,"ArchitectsDaughter-Regular.ttf"); pdfmetrics.registerFont(TTFont("AD",FONT))
W,H=21.0,12.5; P=3.0; M=0.5; HALF=9.0; FS=9
MEAS="W        cm   |   H        cm   |   D        cm"; MEAS_Y=11.65

def chevron_shapes(side):
    """Polygons (cm, y from top) for the punch strip; side 'R' as in the photo, 'L' mirrored."""
    polys=[]
    x0=W-P
    peaks=5; per=H/peaks; amp=0.45
    edge=[(x0+P*0+P, 0)]
    pts=[(W,0)]
    for k in range(peaks):
        pts.append((W-amp,(k+0.5)*per)); pts.append((W,(k+1)*per))
    outer=[(x0,0)]+pts+[(x0,H)]
    polys.append(("outer",pts))
    rows=10; rh=H/rows; h=rh*0.32; d=0.32; t=0.14
    tips=[x0+0.95,x0+1.6,x0+2.25]
    for r in range(rows):
        cy=(r+0.5)*rh
        for tx in tips:
            polys.append(("slot",[(tx-d,cy-h),(tx,cy),(tx-d,cy+h),(tx-d-t,cy+h),(tx-t,cy),(tx-d-t,cy-h)]))
    if side=="L":
        polys=[(n,[(W-x,y) for x,y in p]) for n,p in polys]
    return polys

def layout(side):
    ux=P if side=="L" else 0.0          # usable area start
    mid=ux+HALF
    sketch=(ux+M,M,HALF-2*M,10.2 if side=="F" or side=="R" else H-2*M)
    return ux,mid

g=lambda v:Color(v,v,v)
SIDES={"front":dict(punch="R",ux=0.0,meas=True,story="STORY OF THE ITEM"),
       "back": dict(punch="L",ux=P,  meas=False,story="BACKSTORY")}
def boxes(s):
    ux=s["ux"]; mid=ux+HALF
    st_h=10.2 if s["meas"] else H-2*M
    return mid,[((ux+M,M,HALF-2*M,H-2*M),"SKETCH OF THE ITEM"),((mid+M,M,HALF-2*M,st_h),s["story"])]

def pdf_side(c,s,guide):
    Y=lambda y:(H-y)*cm
    mid,bx=boxes(s)
    px=W-P if s["punch"]=="R" else 0.0
    if guide:
        c.setFillColor(g(0.96)); c.rect(px*cm,0,P*cm,H*cm,fill=1,stroke=0)
        c.setStrokeColor(g(0.6)); c.setLineWidth(0.6); c.setDash()
        for n,p in chevron_shapes(s["punch"]):
            path=c.beginPath(); path.moveTo(p[0][0]*cm,Y(p[0][1]))
            for x,y in p[1:]: path.lineTo(x*cm,Y(y))
            if n=="slot": path.close()
            c.drawPath(path,stroke=1,fill=0)
        c.setStrokeColor(g(0.7)); c.setDash(3,2); c.setLineWidth(0.5)
        bx_=px+P if s["punch"]=="L" else px
        c.line(bx_*cm,0,bx_*cm,H*cm)
        c.setStrokeColor(g(0.8)); c.setDash(2,2)
        for (x,y,w,h),lab in bx:
            c.rect(x*cm,Y(y+h),w*cm,h*cm,fill=0,stroke=1)
            c.setFillColor(g(0.6)); c.setFont("AD",10)
            c.drawCentredString((x+w/2)*cm,Y(y+h/2)-3,lab)
            c.setFont("AD",7.5); c.drawCentredString((x+w/2)*cm,Y(y+h/2)-15,f"{w:g} x {h:g} cm")
        c.setFont("AD",7); c.setFillColor(g(0.6))
        c.setDash()
    c.setStrokeColor(g(0.85)); c.setLineWidth(0.4)
    c.line(mid*cm,Y(0.8),mid*cm,Y(H-0.8))
    if s["meas"]:
        c.setFillColor(g(0.35)); c.setFont("AD",FS)
        c.drawCentredString((s["ux"]+HALF*1.5)*cm,Y(MEAS_Y),MEAS)

def make_pdf(path,guide):
    c=canvas.Canvas(path,pagesize=(W*cm,H*cm))
    for k in ("front","back"): pdf_side(c,SIDES[k],guide); c.showPage()
    c.save()

def make_svg(path,s):
    b64=base64.b64encode(open(FONT,'rb').read()).decode()
    mm=lambda v:round(v*10,2); fs=round(FS/72*25.4,2)
    mid,bx=boxes(s); px=W-P if s["punch"]=="R" else 0.0
    bl=px if s["punch"]=="R" else P
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}cm" height="{H}cm" viewBox="0 0 {mm(W)} {mm(H)}">',
       f'<defs><style>@font-face{{font-family:"Architects Daughter";src:url(data:font/ttf;base64,{b64}) format("truetype");}} text{{font-family:"Architects Daughter",cursive;white-space:pre;}}</style></defs>',
       f'<rect width="{mm(W)}" height="{mm(H)}" fill="#fff"/>',
       '<g id="guides-delete-before-printing">',
       f'<rect x="{mm(px)}" y="0" width="{mm(P)}" height="{mm(H)}" fill="#f5f5f5"/>']
    for n,p in chevron_shapes(s["punch"]):
        pts=" ".join(f"{mm(x)},{mm(y)}" for x,y in p)
        tag="polygon" if n=="slot" else "polyline"
        o.append(f'<{tag} points="{pts}" fill="none" stroke="#999" stroke-width="0.2"/>')
    o.append(f'<line x1="{mm(bl)}" y1="0" x2="{mm(bl)}" y2="{mm(H)}" stroke="#b3b3b3" stroke-width="0.18" stroke-dasharray="1 0.7"/>')
    for (x,y,w,h),lab in bx:
        o.append(f'<rect x="{mm(x)}" y="{mm(y)}" width="{mm(w)}" height="{mm(h)}" fill="none" stroke="#ccc" stroke-width="0.18" stroke-dasharray="0.7 0.7"/>')
        o.append(f'<text x="{mm(x+w/2)}" y="{mm(y+h/2)+1}" text-anchor="middle" font-size="3.5" fill="#999">{lab}</text>')
        o.append(f'<text x="{mm(x+w/2)}" y="{mm(y+h/2)+5.2}" text-anchor="middle" font-size="2.65" fill="#999">{w:g} x {h:g} cm</text>')
    o.append('</g>')
    o.append(f'<line id="divider" x1="{mm(mid)}" y1="{mm(0.8)}" x2="{mm(mid)}" y2="{mm(H-0.8)}" stroke="#d9d9d9" stroke-width="0.14"/>')
    if s["meas"]:
        o.append(f'<text id="measurements" x="{mm(s["ux"]+HALF*1.5)}" y="{mm(MEAS_Y)}" text-anchor="middle" font-size="{fs}" fill="#595959" xml:space="preserve">{MEAS}</text>')
    o.append(f'<text id="story-text" x="{mm(bx[1][0][0])}" y="{mm(M)+4}" font-size="{fs}" fill="#333"></text>')
    o.append('</svg>'); open(path,'w').write("\n".join(o))

d=os.path.join(HERE,"..")+"/"
make_pdf(d+"postcard-guide.pdf",True); make_pdf(d+"postcard-print.pdf",False)
make_svg(d+"postcard-front.svg",SIDES["front"]); make_svg(d+"postcard-back.svg",SIDES["back"])

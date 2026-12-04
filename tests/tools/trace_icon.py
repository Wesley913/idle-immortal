# Turn a black-on-white icon (PNG/JPG) into one SVG path for the game.
# usage: python3 tests/tools/trace_icon.py icon.png 256  -> prints "viewBox|path" ; needs: pip install potracer pillow
# A sheet of icons: crop it into cells first (e.g. 3x5 grid, cell = W/5 x H/3), then trace each cell.
# usage: trace.py in.png size -> prints "viewBox|pathdata"; downscales first so the path stays small
import sys, potrace
from PIL import Image
im=Image.open(sys.argv[1]).convert('L');S=int(sys.argv[2])
# crop to the drawing, then pad to a square so the icon fills the button
bb=im.point(lambda p:255 if p<128 else 0).getbbox();im=im.crop(bb);W,H=im.size;M=max(W,H);sq=Image.new('L',(M,M),255);sq.paste(im,((M-W)//2,(M-H)//2));im=sq
w,h=im.size;sc=S/max(w,h);im=im.resize((round(w*sc),round(h*sc)),Image.LANCZOS)
bm=potrace.Bitmap(im.point(lambda p:0 if p<128 else 255).convert('1'))
pl=bm.trace(turdsize=4,alphamax=1.0,opticurve=True,opttolerance=0.4)
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
d=[]
for c in pl:
    s=c.start_point;d.append('M%s %s'%(f(s.x),f(s.y)))
    for seg in c.segments:
        if seg.is_corner:d.append('L%s %sL%s %s'%(f(seg.c.x),f(seg.c.y),f(seg.end_point.x),f(seg.end_point.y)))
        else:d.append('C%s %s %s %s %s %s'%(f(seg.c1.x),f(seg.c1.y),f(seg.c2.x),f(seg.c2.y),f(seg.end_point.x),f(seg.end_point.y)))
    d.append('Z')
print('0 0 %d %d|%s'%(im.size[0],im.size[1],''.join(d)))

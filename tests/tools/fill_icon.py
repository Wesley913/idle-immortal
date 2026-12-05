# usage (in the folder with the cropped cells): python3 fill_icon.py craft set ...  -> name_f.png, then trace_icon.py
# fill each icon's enclosed areas solid; interior outlines become thin white gaps
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
for n in sys.argv[1:]:
    im=Image.open(n+'.png').convert('L').point(lambda p:0 if p<128 else 255)
    W,H=im.size;pad=Image.new('L',(W+4,H+4),255);pad.paste(im,(2,2))
    ff=pad.copy();ImageDraw.floodfill(ff,(0,0),128)
    sil=ff.point(lambda p:255 if p==128 else 0)          # 255 outside, 0 = solid silhouette
    ink=pad.point(lambda p:255 if p==0 else 0)            # 255 on drawn lines
    inner=ImageChops.multiply(ink,sil.point(lambda p:255-p).filter(ImageFilter.MinFilter(35)))  # lines away from the outer edge
    inner=inner.filter(ImageFilter.MinFilter(5))          # thinner gap
    out=ImageChops.lighter(sil,inner)                     # white gaps inside the black body
    out.crop((2,2,W+2,H+2)).save(n+'_f.png')

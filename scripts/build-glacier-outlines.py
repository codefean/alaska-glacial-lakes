"""
Build public/glaciers-named.geojson (glacier name outlines for the lake map).

Source: Randolph Glacier Inventory 7.0 (NSIDC-0770), regional "G" files
  RGI2000-v7.0-G-01_alaska.zip and RGI2000-v7.0-G-02_western_canada_usa.zip
  https://daacdata.apps.nsidc.org/pub/DATASETS/nsidc0770_rgi_v7/regional_files/RGI2000-v7.0-G/
  (free Earthdata login needed to download)

Usage (from the project folder):
  pip install pyshp shapely
  unzip the two zips into a folder, then:
  python3 scripts/build-glacier-outlines.py path/to/unzipped/folder

Keeps: every named glacier in Alaska (region 01), plus named glaciers in
western Canada/USA (region 02) within 100 km of a lake in public/AK_GL.csv.
Lake glaciers that RGI 7 leaves unnamed are matched to the largest glacier
(>= 10 km2) within 3 km of the lake. Outlines are simplified to keep the file small.
"""
import shapefile, json, csv, math, os, sys
from shapely.geometry import shape, mapping, Point
from shapely.ops import unary_union
from shapely import set_precision

HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.dirname(HERE)
RGI_DIR=sys.argv[1] if len(sys.argv)>1 else '.'
LAKES_CSV=os.path.join(ROOT,'public','AK_GL.csv')
OUT=os.path.join(ROOT,'public','glaciers-named.geojson')
SRC=[os.path.join(RGI_DIR,n) for n in ['RGI2000-v7.0-G-01_alaska','RGI2000-v7.0-G-02_western_canada_usa']]
lakes=[l for l in csv.DictReader(open(LAKES_CSV)) if l['GlacierName'] not in ('','NA')]

recs=[]
for s in SRC:
    r=shapefile.Reader(shp=open(s+'.shp','rb'), dbf=open(s+'.dbf','rb'), shx=open(s+'.shx','rb'), encoding='latin-1')
    fields=[f[0] for f in r.fields[1:]]
    for sr in r.iterShapeRecords():
        a=dict(zip(fields, sr.record))
        recs.append((a, sr.shape))
print('records',len(recs))

def near_lake(a,km=100):
    cx,cy=a['cenlon'],a['cenlat']
    for l in all_lakes:
        lx,ly=float(l['lon']),float(l['lat'])
        if abs(cy-ly)*111<km and abs(cx-lx)*111*math.cos(math.radians(ly))<km: return True
    return False
all_lakes=list(csv.DictReader(open(LAKES_CSV)))
named={}
for a,shp in recs:
    n=(a['glac_name'] or '').strip()
    if not n: continue
    if a['o1region']=='01' or near_lake(a):
        named.setdefault(n,[]).append((a,shp))

# Lake glaciers missing a name in RGI 7: assign to the largest glacier touching the lake (within 1.5 km)
want={}
for l in lakes:
    g=l['GlacierName'].strip()
    if g.lower()=='nizina': g='Nizina Glacier'
    if g in named: continue
    want.setdefault(g,[]).append((float(l['lon']),float(l['lat']),l['LakeName'] or l['LakeID']))
assigned=[]
for g,pts in want.items():
    best=None
    for lon,lat,lname in pts:
        dlat=3/111; dlon=3/(111*math.cos(math.radians(lat)))
        p=Point(lon,lat)
        for a,shp in recs:
            if (a['glac_name'] or '').strip(): continue
            bx=shp.bbox
            if bx[0]>lon+dlon or bx[2]<lon-dlon or bx[1]>lat+dlat or bx[3]<lat-dlat: continue
            geom=shape(shp.__geo_interface__)
            d=geom.distance(p)
            if d<= max(dlat,dlon) and a['area_km2']>=10:
                if best is None or a['area_km2']>best[0]['area_km2']: best=(a,shp,lname)
    if best:
        named.setdefault(g,[]).append((best[0],best[1]))
        assigned.append((g,best[0]['rgi_id'],round(best[0]['area_km2'],1),best[2]))
    else:
        assigned.append((g,None,None,pts[0][2]))
for x in assigned: print('assigned',x)

feats=[]
for n,items in named.items():
    for a,shp in items:
        geom=shape(shp.__geo_interface__)
        if not geom.is_valid: geom=geom.buffer(0)
        area=a['area_km2']
        tol = 0.0008 if area < 50 else 0.0015 if area < 500 else 0.0025
        # drop small holes (nunataks) - they add vertices but don't help the outline
        from shapely.geometry import Polygon, MultiPolygon
        def strip(p):
            return Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 4e-4])
        if geom.geom_type == 'Polygon': geom = strip(geom)
        elif geom.geom_type == 'MultiPolygon': geom = MultiPolygon([strip(p) for p in geom.geoms])
        g2=geom.simplify(tol, preserve_topology=True)
        if g2.is_empty: continue
        g2=set_precision(g2, 0.0001)
        if g2.is_empty: continue
        feats.append({'type':'Feature','properties':{'name':n},'geometry':mapping(g2)})
fc={'type':'FeatureCollection','features':feats}
s=json.dumps(fc,separators=(',',':'))
open(OUT,'w').write(s)
print('features',len(feats),'bytes',len(s))

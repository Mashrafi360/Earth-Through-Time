"""Import CShapes 2.0 GW. Run from root with the original R archive path."""
import datetime as dt
import gzip, hashlib, json, lzma, sys, tarfile
from pathlib import Path
from functools import cache
import shapely as geo
from shapely.geometry import Polygon, MultiPolygon

dest = Path("public/history")
years = [1886,1900,1914,1925,1939,1945,1960,1975,1990,2000,2010,2019]
digest = "6708b263224888c368aab136cdcae8a24c220bd07929af10f8bd69cf53634caa"
archive = Path(sys.argv[1])
assert hashlib.sha256(archive.read_bytes()).hexdigest() == digest
with tarfile.open(archive) as tar:
    dataset = json.loads(lzma.decompress(tar.extractfile("cshapes/inst/extdata/cshapes_2_gw.topojson.xz").read()))
assert "transform" not in dataset
features = next(iter(dataset["objects"].values()))["geometries"]
assert len({f["properties"]["fid"] for f in features}) == len(features)
def ring(ids):
    points = []
    for i in ids:
        arc = dataset["arcs"][i] if i >= 0 else dataset["arcs"][~i][::-1]
        if points:
            assert points[-1] == arc[0]
            points.extend(arc[1:])
        else:
            points.extend(arc)
    assert points[0] == points[-1]
    return points

def parts(shape):
    if shape.geom_type=="Polygon":
        yield shape
    elif hasattr(shape,"geoms"):
        for sub in shape.geoms:
            yield from parts(sub)

def validate(shape):
    assert shape.is_valid and not shape.is_empty and shape.area>0
    x,y,X,Y=shape.bounds
    assert -180<=x<X<=180 and -90<=y<Y<=90
    for p in parts(shape):
        for r in [p.exterior,*p.interiors]:
            # This source already splits the dateline. Reject unsplit imports.
            assert all(abs(a[0]-b[0])<=180 for a,b in zip(r.coords,r.coords[1:]))

@cache
def geometry(idx):
    f=features[idx]
    assert f["type"] in ("Polygon","MultiPolygon")
    polys=f["arcs"] if f["type"]=="MultiPolygon" else [f["arcs"]]
    raw=MultiPolygon([Polygon(ring(p[0]),[ring(h) for h in p[1:]]) for p in polys])
    assert not raw.is_empty
    fixed=raw if raw.is_valid else geo.union_all(list(parts(geo.make_valid(raw))))
    validate(fixed)
    for tolerance in [.025,.005,.001,0]:
        result=geo.set_precision(fixed.simplify(tolerance,preserve_topology=True),.0001)
        if abs(result.area-fixed.area)<max(.00001,fixed.area*.02):break
    validate(result)
    assert abs(result.area-fixed.area)<max(.00001,fixed.area*.02)
    main=max(parts(result),key=lambda x:x.area)
    point=geo.maximum_inscribed_circle(main,tolerance=.05).coords[0]
    return dict(bounds=result.bounds,center=[round(x,4) for x in point],area=round(main.area,5),
                repaired=not raw.is_valid,polygons=[p.__geo_interface__["coordinates"] for p in parts(result)])

manifest=[]
for year in years:
    date=f"{year}-01-01"
    rows=[]
    for idx,f in enumerate(features):
        p=f["properties"]
        assert dt.date.fromisoformat(p["start"])<=dt.date.fromisoformat(p["end"])
        if not p["start"]<=date<=p["end"]:continue
        assert p["status"] in ["independent","colony","protectorate","mandate","occupied"]
        assert p["b_def"] in [0,1]
        rows.append(dict(**p,**geometry(idx)))
    codes={x["gwcode"] for x in rows}
    assert len(codes)==len(rows)>0 and all(int(r["owner"]) in codes|{0} for r in rows)
    pack=dict(id=f"gw-{year}",date=date,source="cshapes-gw",version="2.0",precision="day",
              scope="Global series · partial coverage",coverage="partial",
              license="CC BY-NC-SA 4.0",rows=rows)
    content=gzip.compress(json.dumps(pack,separators=(',',':'),allow_nan=False).encode(),mtime=0)
    checksum=hashlib.sha256(content).hexdigest()
    filename=f"gw-{year}-{checksum[:10]}.bin"
    (dest/filename).write_bytes(content)
    manifest.append(dict(year=year,file=filename,hash=checksum,count=len(rows)))
    print(year,len(rows),len(content),sum(r['repaired'] for r in rows))
Path("src/data/manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")

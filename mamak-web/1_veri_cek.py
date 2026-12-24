# Overture Maps acik verisinden Mamak ilcesindeki isletmeleri ceker (pip install pyarrow shapely)
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, json, os
import shapely
R="2026-12-16.0"
s3=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=os.environ.get("HTTPS_PROXY"),tls_ca_file_path=os.environ.get("SSL_CERT_FILE") or "")
def q(t,box,cols=None):
    d=ds.dataset(f"overturemaps-us-west-2/release/{R}/{t}/",filesystem=s3,format="parquet")
    x0,y0,x1,y1=box
    f=(pc.field("bbox","xmin")<x1)&(pc.field("bbox","xmax")>x0)&(pc.field("bbox","ymin")<y1)&(pc.field("bbox","ymax")>y0)
    return d.to_table(filter=f,columns=cols)
box=(32.80,39.80,33.25,40.10)
a=q("theme=divisions/type=division_area",box).to_pylist()
for r in a: 
    if r['subtype'] in('county','region','localadmin'): print(r['subtype'],r['names']['primary'],r['class'])
m=[r for r in a if r['names']['primary']=='Mamak' and r['subtype'] in('county','localadmin')]
g=shapely.from_wkb(m[0]['geometry']); print(g.bounds)
p=q("theme=places/type=place",g.bounds).to_pylist()
out=[]
for r in p:
    pt=shapely.from_wkb(r['geometry'])
    if g.contains(pt):
        r['lon'],r['lat']=pt.x,pt.y; r.pop('geometry'); out.append(r)
json.dump(out,open('veri/mamak.json','w'),ensure_ascii=False,default=str)
print(len(p),len(out)); print(json.dumps(out[0],ensure_ascii=False,default=str))

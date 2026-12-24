import json,re
O='/home/claude/w/old/'; N='/home/claude/canvas2/project/'
m=dict(zip(json.load(open('/home/claude/w/ids.json')),open('/home/claude/w/newids.txt').read().split())); assert len(m)==94 and len(set(m.values()))==94
B=json.load(open(O+'canvas.json'))['boards']
def rd(n):
    x=open(O+n+'.dc.html').read(); x=re.sub(r'/_blob/([0-9a-f]+)',lambda k:'/_blob/'+m[k[1]],x); return x
def kids(x):
    a=re.search(r'<div style="position:relative;width:\d+px;height:(\d+)px">',x); i=a.end(); out=[]; d=0; s=i
    for t in re.finditer(r'<div\b|</div>',x[i:]):
        p=i+t.start()
        if t[0]=='</div>':
            if d==0: return a,i,p,out
            d-=1
            if d==0: out.append(x[s:p+6]); s=p+6
        else:
            if d==0: assert x[s:p].strip()=='',x[s:p][:80]; s=p
            d+=1
cuts={'Stories335':[5887],'Stories336':[4382],'Stories339':[5268,11587],'Stories343':[2603]}
def split(n):
    x=rd(n); a,i,j,ks=kids(x); H=int(a[1]); cs=[0]+cuts[n]+[H]; k=len(cs)-1; title=re.search(r'<b style="font-size: 22px[^>]*>(.*?)</b>',x)[1]; res=[]
    top=lambda s:int(re.search(r'top:(\d+)px',s[:400])[1]); used=0
    for q in range(k):
        lo,hi=cs[q],cs[q+1]; part=[s for s in ks if lo<=top(s)<hi]; used+=len(part)
        sh=(lo-30) if q else 0
        body=''.join(re.sub(r'top:(\d+)px',lambda t:f'top:{int(t[1])-sh}px',s,1) for s in part)
        h=hi-sh; F=h+(230 if q==0 else 230)
        y=x[:a.start()]+a[0].replace(f'height:{H}px',f'height:{h}px')+body+x[j:]
        y=re.sub(r'(<div style="width: \d+px; height: )\d+px',rf'\g<1>{F}px',y,1); y=re.sub(r'("\$preview":\{"width":\d+,"height":)\d+',rf'\g<1>{F}',y)
        y=y.replace(title+'</b>',f'{title}, part {q+1} of {k}</b>',1)
        f=n+('' if q==0 else f'-{q+1}'); open(N+f+'.dc.html','w').write(y); res.append((f,F))
    assert used==len(ks),(used,len(ks)); return res
boards={}; order=[]
def put(f,x,y,w,h,pg,title): boards[f+'.dc.html']={"x":x,"y":y,"w":w,"h":h,"page":pg,"title":title}; order.append(f+'.dc.html'); assert h<=8000,(f,h)
def row(n,y,pg):
    b=B[n+'.dc.html']
    if n in cuts:
        r=split(n); x=0
        for q,(f,h) in enumerate(r): put(f,x,y,b['w'],h,pg,f"{b['title']}, part {q+1} of {len(r)}"); x+=b['w']+80
        return y+max(h for _,h in r)+200
    open(N+n+'.dc.html','w').write(rd(n)); put(n,0,y,b['w'],b['h'],pg,b['title']); return y+b['h']+200
put('Stories348',0,0,1636,4731,'page-1','B189 Health counts only after the foods have arrived'); y=4931
for n in ['Stories344','Stories343','Stories335','Stories336','Stories339']: y=row(n,y,'page-1')
print('next free y, Tickets',y); y=0
for n in ['Stories199','Stories198','Stories144','Stories189','Stories196','Stories227','Stories228','Stories229','Stories247','Stories248','Stories249']: y=row(n,y,'page-later')
x=0
for n in ['Build','Paths']:
    b=B[n+'.dc.html']; open(N+n+'.dc.html','w').write(rd(n)); put(n,x,0,b['w'],b['h'],'page-system',b['title']); x+=b['w']+120
k=B['Kanban.dc.html']; print('kanban',k); put('Kanban',0,0,2020,4860,'page-kanban',k['title'])
c={"v":3,"createdOnFiles":{"v":1,"at":"2026-12-24T15:02:00Z"},"title":"Chef Mealan, open tickets","launch":{"view":"canvas","page":"page-1"},"pages":[{"id":"page-1","name":"Tickets"},{"id":"page-kanban","name":"Kanban"},{"id":"page-later","name":"Later and parked"},{"id":"page-system","name":"System"}],"boards":boards,"order":order,"notes":{},"designSystems":[]}
json.dump(c,open(N+'canvas.json','w'),ensure_ascii=False,indent=2)
for f,b in boards.items(): print(f,b['y'],b['w'],b['h'])

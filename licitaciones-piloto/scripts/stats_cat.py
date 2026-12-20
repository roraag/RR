import json,collections,datetime as dt
B=json.load(open('cat/clasif.json'))
now=dt.datetime(2026,12,20,19,23)
def d(r):
    try: return (dt.datetime.strptime(r['apertura'].strip()[:16],'%d/%m/%Y %H:%M')-now).total_seconds()/86400
    except: return None
for r in B: r['dias']=d(r)
json.dump(B,open('cat/clasif.json','w'),ensure_ascii=False)
print('sin fecha',sum(r['dias'] is None for r in B))
print('tipos',collections.Counter(r['tipo_n'] for r in B).most_common())
G=collections.defaultdict(list)
for r in B: G[r['rubro']].append(r)
out={}
for k,L in sorted(G.items(),key=lambda x:-len(x[1])):
    t=collections.Counter(r['tipo_n'] for r in L)
    inc=collections.Counter(r['inciso'] for r in L).most_common(4)
    d7=sum(1 for r in L if r['dias'] is not None and r['dias']<=7)
    d730=sum(1 for r in L if r['dias'] is not None and 7<r['dias']<=30)
    d30=sum(1 for r in L if r['dias'] is not None and r['dias']>30)
    out[k]=dict(n=len(L),tipos=dict(t),inc=inc,d7=d7,d730=d730,d30=d30,ej=[r['obj'][:90].replace('\n',' ') for r in L[:6]])
    print(f"\n## {k} n={len(L)} | <=7d {d7} | 8-30d {d730} | >30d {d30}")
    print('  ',dict(t)); print('  ',inc)
json.dump(out,open('cat/stats.json','w'),ensure_ascii=False,indent=1)

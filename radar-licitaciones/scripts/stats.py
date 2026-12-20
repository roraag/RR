import json,sys,statistics as st,collections,re,datetime
d=json.load(open(sys.argv[1]))
def num(s): return float(s.replace('.','').replace(',','.'))
rows=[]
for v in d.values():
    if 'error' in v: continue
    for it in v.get('items',[]):
        try: pu=num(it['pu']); q=num(it['cant'])
        except: continue
        f=v.get('fecha') 
        rows.append(dict(id=v['id'],url=v['url'],llamado=v.get('llamado'),org=v.get('organismo'),fecha=f,cod=it['cod'],desc=it['desc'],prov=it['prov'],q=q,un=it['unidad'],mon=it['mon'] or '$',pu=pu,carac=it['carac'],npart=len(v.get('participantes',[]))))
json.dump(rows,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
print('rows',len(rows))
for cod in sorted(set(r['cod'] for r in rows if r['cod'])):
    rs=[r for r in rows if r['cod']==cod]
    print('\n### cod',cod,rs[0]['desc'],'n=',len(rs))
    for (mon,un),g in collections.Counter((r['mon'],r['un']) for r in rs).most_common(4):
        ps=sorted(r['pu'] for r in rs if r['mon']==mon and r['un']==un)
        if len(ps)>=2: q=st.quantiles(ps,n=4)
        else: q=[ps[0]]*3
        print(f"  {mon} / {un}: n={g} p25={q[0]:.0f} med={st.median(ps):.0f} p75={q[2]:.0f} min={ps[0]:.0f} max={ps[-1]:.0f}")
    print('  top ganadores:',collections.Counter(r['prov'] for r in rs).most_common(6))
    print('  participantes promedio:',round(st.mean(r['npart'] for r in rs),1))

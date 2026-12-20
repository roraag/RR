import json,sys,collections
sys.path.insert(0,'scripts'); from clasif import clasif, CR
C=json.load(open('cat/clasif.json'))
def cl(r):
    x=clasif(r['obj'])
    if x.startswith('Otros') and r['items']: x=clasif(r['items'])
    return x
for r in C: r['rubro']=cl(r)
json.dump(C,open('cat/clasif.json','w'),ensure_ascii=False)
for k,v in collections.Counter(r['rubro'] for r in C).most_common(): print(v,k)

#!/usr/bin/env python3
import json, re
from pathlib import Path
from collections import Counter, defaultdict

ROOT = Path('graphify-out/batches')
OUT = Path('graphify-out/supergraph')
OUT.mkdir(parents=True, exist_ok=True)

def norm_batch(name):
    return re.sub(r'[^a-zA-Z0-9_]+','_',name).strip('_')

nodes = {}
links = []
batch_stats = []
node_batches = defaultdict(set)

for gp in sorted(ROOT.glob('*/graph.json')):
    batch = gp.parent.name
    data = json.loads(gp.read_text())
    ns = data.get('nodes', [])
    es = data.get('links', data.get('edges', []))
    prefix = norm_batch(batch)
    local_map = {}
    for n in ns:
        old = n.get('id') or n.get('label')
        source = n.get('source_file') or ''
        # preserve cross-batch identity when source+label matches; else prefix id
        stable = f"{source}::{n.get('label', old)}" if source else f"{prefix}::{old}"
        nid = 'sg_' + re.sub(r'[^a-zA-Z0-9_]+','_',stable).strip('_').lower()[:220]
        # collision guard
        base=nid; i=2
        while nid in nodes and nodes[nid].get('_stable') != stable:
            nid=f'{base}_{i}'; i+=1
        local_map[old]=nid
        if nid not in nodes:
            nn=dict(n)
            nn['id']=nid
            nn['batch']=batch
            nn['batches']=[batch]
            nn['_stable']=stable
            nodes[nid]=nn
        else:
            if batch not in nodes[nid]['batches']:
                nodes[nid]['batches'].append(batch)
        node_batches[nid].add(batch)
    for e in es:
        src=local_map.get(e.get('source'))
        tgt=local_map.get(e.get('target'))
        if not src or not tgt: continue
        ee=dict(e)
        ee['source']=src; ee['target']=tgt; ee['batch']=batch
        links.append(ee)
    batch_stats.append({'batch':batch,'nodes':len(ns),'edges':len(es)})

# add batch containment nodes + edges
for st in batch_stats:
    bid='batch_'+norm_batch(st['batch'])
    nodes[bid]={'id':bid,'label':st['batch'],'file_type':'batch','source_file':st['batch'],'source_location':None,'batch':st['batch'],'batches':[st['batch']]}
for nid,n in list(nodes.items()):
    if n.get('file_type')=='batch': continue
    for b in n.get('batches',[]):
        links.append({'source':'batch_'+norm_batch(b),'target':nid,'relation':'contains','confidence':'EXTRACTED','confidence_score':1.0,'source_file':b,'source_location':'batch membership','weight':0.2,'batch':b})

# cross-batch source-file bridge: same source file nodes
by_source=defaultdict(list)
for nid,n in nodes.items():
    sf=n.get('source_file')
    if sf and n.get('file_type')!='batch': by_source[sf].append(nid)
for sf, ids in by_source.items():
    if len(ids)>1:
        ids=ids[:20]
        for a,b in zip(ids, ids[1:]):
            links.append({'source':a,'target':b,'relation':'same_source_file','confidence':'EXTRACTED','confidence_score':1.0,'source_file':sf,'source_location':'supergraph merge','weight':0.5,'batch':'supergraph'})

out={'directed':True,'multigraph':False,'graph':{'name':'Khanect OMNI supergraph'},'nodes':list(nodes.values()),'links':links}
# remove private stable
for n in out['nodes']: n.pop('_stable',None)
(OUT/'graph.json').write_text(json.dumps(out, indent=2))
(OUT/'batch_stats.json').write_text(json.dumps(batch_stats, indent=2))

# report
bt=sorted(batch_stats, key=lambda x:x['nodes'], reverse=True)
deg=Counter()
for e in links:
    deg[e['source']]+=1; deg[e['target']]+=1
top_nodes=deg.most_common(25)
label={n['id']:n.get('label',n['id']) for n in out['nodes']}
lines=['# Khanect OMNI Graphify Supergraph','',f'- batches: {len(batch_stats)}',f'- nodes: {len(out["nodes"])}',f'- edges: {len(links)}','', '## Largest Batches']
for s in bt[:20]: lines.append(f'- `{s["batch"]}` — {s["nodes"]} nodes, {s["edges"]} edges')
lines += ['', '## Top Degree Nodes']
for nid,d in top_nodes: lines.append(f'- `{label.get(nid,nid)}` — degree {d}')
(OUT/'SUPERGRAPH_REPORT.md').write_text('\n'.join(lines)+'\n')
print(f'Supergraph: {len(batch_stats)} batches, {len(out["nodes"])} nodes, {len(links)} edges')
print('Outputs: graphify-out/supergraph/graph.json, SUPERGRAPH_REPORT.md')

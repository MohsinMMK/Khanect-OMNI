#!/usr/bin/env python3
import json, sys, re
from pathlib import Path
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json, to_html


def safe_id(s: str) -> str:
    return re.sub(r'[^a-zA-Z0-9_]+', '_', s).strip('_').lower() or 'root'


def main() -> int:
    if len(sys.argv) < 4:
        print('usage: run_docs_batch.py <batch> <label> <glob> [glob...]')
        return 2
    batch, label, patterns = sys.argv[1], sys.argv[2], sys.argv[3:]
    files=[]
    for pat in patterns:
        files += [p for p in Path('.').glob(pat) if p.is_file() and p.suffix.lower() in {'.md','.mdx','.txt','.yaml','.yml','.sql'}]
    files=sorted(set(files))
    words=0; nodes=[]; edges=[]; dirs={}
    for p in files:
        text=p.read_text(errors='ignore')
        words += len(text.split())
        rel=str(p)
        fid='doc_'+safe_id(rel)
        title=p.stem.replace('-',' ').replace('_',' ').title()
        m=re.search(r'^#\s+(.+)$', text, re.M)
        if m: title=m.group(1).strip()[:120]
        nodes.append({'id':fid,'label':title,'file_type':'document','source_file':rel,'source_location':None,'source_url':None,'captured_at':None,'author':None,'contributor':None})
        parts=p.parts[:-1]
        if parts:
            did='dir_'+safe_id('/'.join(parts))
            if did not in dirs:
                dirs[did]={'id':did,'label':'/'.join(parts),'file_type':'document','source_file':'/'.join(parts),'source_location':None,'source_url':None,'captured_at':None,'author':None,'contributor':None}
            edges.append({'source':did,'target':fid,'relation':'references','confidence':'EXTRACTED','confidence_score':1.0,'source_file':rel,'source_location':'directory contains file','weight':1.0})
        for h in re.findall(r'^#{2,3}\s+(.+)$', text, re.M)[:8]:
            hid=fid+'_section_'+safe_id(h[:80])
            nodes.append({'id':hid,'label':h.strip()[:120],'file_type':'rationale','source_file':rel,'source_location':None,'source_url':None,'captured_at':None,'author':None,'contributor':None})
            edges.append({'source':fid,'target':hid,'relation':'implements','confidence':'EXTRACTED','confidence_score':1.0,'source_file':rel,'source_location':'markdown heading','weight':1.0})
    nodes=list(dirs.values())+nodes
    extraction={'nodes':nodes,'edges':edges,'hyperedges':[],'input_tokens':0,'output_tokens':0}
    detection={'total_files':len(files),'total_words':words,'files':{'docs':[str(p) for p in files]},'skipped_sensitive':[]}
    G=build_from_json(extraction)
    communities=cluster(G); cohesion=score_all(G,communities)
    labels={cid:f'{batch} {cid}' for cid in communities}
    gods=god_nodes(G); surprises=surprising_connections(G,communities); questions=suggest_questions(G,communities,labels)
    outdir=Path('graphify-out/batches')/batch; outdir.mkdir(parents=True,exist_ok=True)
    (outdir/'extract.json').write_text(json.dumps(extraction,indent=2))
    (outdir/'detect.json').write_text(json.dumps(detection,indent=2))
    (outdir/'GRAPH_REPORT.md').write_text(generate(G,communities,cohesion,labels,gods,surprises,detection,{'input':0,'output':0},label,suggested_questions=questions))
    to_json(G,communities,str(outdir/'graph.json'))
    to_html(G,communities,str(outdir/'graph.html'),community_labels=labels)
    print(f'Corpus: {len(files)} files · ~{words:,} words')
    print(f'Graph: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges, {len(communities)} communities')
    print(f'Done: {outdir}')
    return 0

if __name__ == '__main__':
    raise SystemExit(main())

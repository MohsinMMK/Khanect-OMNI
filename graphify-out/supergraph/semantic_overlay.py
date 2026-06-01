#!/usr/bin/env python3
import json, re
from pathlib import Path

BASE=Path('graphify-out/supergraph/graph.json')
OUT=Path('graphify-out/supergraph')

def nid(s): return 'semantic_'+re.sub(r'[^a-zA-Z0-9_]+','_',s).strip('_').lower()

concepts={
'web_dashboard':'Web Dashboard (TanStack Start)',
'backend_services':'Go Encore Backend Services',
'mobile_patient':'Patient Mobile App',
'mobile_staff':'Staff Mobile App',
'data_layer':'Shared Data Layer',
'ui_package':'Shared UI Package',
'api_client':'API Client Package',
'supabase_db':'Supabase/Postgres Database',
'openfga_auth':'OpenFGA Authorization',
'tenant_isolation':'Tenant Isolation/RLS',
'patient_domain':'Patient Domain',
'inpatient_domain':'Inpatient Domain',
'billing_domain':'Billing Domain',
'appointments_domain':'Appointments Domain',
'agent_ai':'AI/Voice Agent',
'livekit_voice':'LiveKit Voice',
'docs_planning':'Docs & Planning Corpus',
'infra_ops':'Infra/Ops Manifests',
'scripts_ops':'Operational Scripts',
'graphify_batches':'Graphify Batch Corpus',
}
edges=[
('web_dashboard','backend_services','calls_server_functions_to_backend','INFERRED',0.8),
('web_dashboard','data_layer','uses','EXTRACTED',0.9),
('web_dashboard','ui_package','uses','EXTRACTED',0.9),
('web_dashboard','api_client','uses','EXTRACTED',0.8),
('mobile_patient','api_client','uses','INFERRED',0.75),
('mobile_staff','api_client','uses','INFERRED',0.75),
('mobile_patient','data_layer','uses','INFERRED',0.75),
('mobile_staff','data_layer','uses','INFERRED',0.75),
('backend_services','supabase_db','persists_to','EXTRACTED',0.9),
('backend_services','openfga_auth','checks_authorization_with','EXTRACTED',0.85),
('openfga_auth','tenant_isolation','implements','EXTRACTED',0.9),
('supabase_db','tenant_isolation','enforces','EXTRACTED',0.9),
('patient_domain','tenant_isolation','requires','EXTRACTED',0.95),
('inpatient_domain','patient_domain','extends','INFERRED',0.8),
('billing_domain','patient_domain','references','INFERRED',0.8),
('appointments_domain','patient_domain','references','INFERRED',0.8),
('backend_services','patient_domain','implements','EXTRACTED',0.85),
('backend_services','inpatient_domain','implements','EXTRACTED',0.85),
('backend_services','billing_domain','implements','EXTRACTED',0.85),
('backend_services','appointments_domain','implements','EXTRACTED',0.85),
('agent_ai','backend_services','integrates_with','EXTRACTED',0.8),
('agent_ai','livekit_voice','uses','EXTRACTED',0.9),
('infra_ops','livekit_voice','deploys','EXTRACTED',0.8),
('infra_ops','backend_services','deploys','INFERRED',0.75),
('scripts_ops','openfga_auth','syncs_models_and_tuples','EXTRACTED',0.85),
('docs_planning','graphify_batches','documents','EXTRACTED',0.8),
('graphify_batches','web_dashboard','maps','EXTRACTED',1.0),
('graphify_batches','backend_services','maps','EXTRACTED',1.0),
('graphify_batches','mobile_patient','maps','EXTRACTED',1.0),
('graphify_batches','mobile_staff','maps','EXTRACTED',1.0),
]

data=json.loads(BASE.read_text())
existing={n['id'] for n in data['nodes']}
for k,label in concepts.items():
    i=nid(k)
    if i not in existing:
        data['nodes'].append({'id':i,'label':label,'file_type':'rationale','source_file':'graphify-out/supergraph/semantic_overlay.py','source_location':'curated semantic overlay','batch':'semantic-overlay','batches':['semantic-overlay']})
for s,t,rel,conf,score in edges:
    data['links'].append({'source':nid(s),'target':nid(t),'relation':rel,'confidence':conf,'confidence_score':score,'source_file':'semantic-overlay','source_location':'curated repo architecture relation','weight':1.0,'batch':'semantic-overlay'})
(OUT/'graph.semantic.json').write_text(json.dumps(data,indent=2))
lines=['# Semantic Overlay','',f'- concepts: {len(concepts)}',f'- semantic edges: {len(edges)}','','## Concepts']
for k,v in concepts.items(): lines.append(f'- `{k}` — {v}')
lines+=['','## Edges']
for s,t,rel,conf,score in edges: lines.append(f'- `{concepts[s]}` --{rel}--> `{concepts[t]}` [{conf} {score}]')
(OUT/'SEMANTIC_OVERLAY.md').write_text('\n'.join(lines)+'\n')
print(f'Semantic graph: {len(data["nodes"])} nodes, {len(data["links"])} edges')
print('Outputs: graphify-out/supergraph/graph.semantic.json, SEMANTIC_OVERLAY.md')

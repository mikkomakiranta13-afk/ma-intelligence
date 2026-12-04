import json
from pathlib import Path
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[1]
source=json.loads((ROOT/'data/companies.json').read_text(encoding='utf-8'))
companies=[]
for c in source['companies']:
    if c.get('large_cap') is True: continue
    result=c.get('net_income_eur')
    revenue=c.get('revenue_eur')
    if (result is not None and result>=1_000_000) or (result is None and revenue is not None and revenue>=5_000_000):
        companies.append(c)
out={'updated_at':datetime.now(timezone.utc).isoformat(),'demo':True,'companies':companies,'news':[],'opportunities':[{'title':'Esimerkkihypoteesi: add-on-kartoitus','description':'Havainnollistava M&A-analyysikortti. Ei perustu todelliseen yritystietoon.','status':'DEMO · Ei vahvistettu'}]}
(ROOT/'data/dashboard.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+chr(10),encoding='utf-8')
print(f'Generated dashboard: {len(companies)} eligible demo companies')

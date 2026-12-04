import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def eligible(company):
    if company.get("large_cap") is True:
        return False
    revenue = company.get("revenue_eur")
    return type(revenue) in (int, float) and revenue >= 10_000_000

def main():
    source = json.loads((ROOT / "data/companies.json").read_text(encoding="utf-8"))
    companies = sorted((c for c in source["companies"] if eligible(c)), key=lambda c: c["name"].casefold())
    output = dict(updated_at=datetime.now(timezone.utc).isoformat(), demo=source.get("demo", False), companies=companies, news=[], opportunities=[])
    (ROOT / "data/dashboard.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + chr(10), encoding="utf-8")
    print(f"Dashboard: {len(companies)} eligible companies")

if __name__ == "__main__":
    main()

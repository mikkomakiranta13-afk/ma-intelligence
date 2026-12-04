import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def eligible(company):
    revenue = company.get("revenue_eur")
    return (
        company.get("large_cap") is not True
        and type(revenue) in (int, float)
        and revenue >= 10_000_000
    )


def main():
    source = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))
    companies = sorted(
        (company for company in source["companies"] if eligible(company)),
        key=lambda company: company["name"].casefold(),
    )
    output = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "demo": False,
        "companies": companies,
        "news": [],
        "opportunities": [],
    }
    (DATA / "dashboard.json").write_text(
        json.dumps(output, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Dashboard: {len(companies)} eligible companies")


if __name__ == "__main__":
    main()

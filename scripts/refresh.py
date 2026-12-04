import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

DATA = Path(__file__).resolve().parents[1] / "data"
API = "https://avoindata.prh.fi/opendata-ytj-api/v3/companies"
LICENSE = "https://creativecommons.org/licenses/by/4.0/"


def eligible(company):
    revenue = company.get("revenue_eur")
    return (
        company.get("large_cap") is not True
        and type(revenue) in (int, float)
        and revenue >= 10_000_000
    )


def normalize(value):
    return " ".join(value.casefold().split())


def registry(company):
    # Paulig Group is a group label, not a registered company name.
    name = "Paulig Ab" if company.get("id") == "paulig" else company["name"]
    business_id = company.get("business_id")
    query = {"businessId": business_id} if business_id else {"name": name}
    request = Request(
        API + "?" + urlencode(query),
        headers={
            "Accept": "application/json",
            "User-Agent": "ma-intelligence-dashboard/1.0",
        },
    )
    with urlopen(request, timeout=12) as response:
        payload = json.load(response)

    matches = {}
    for result in payload["companies"]:
        bid = result["businessId"]["value"]
        names = [
            entry["name"]
            for entry in result.get("names", []) or []
            if entry.get("version") == 1 and not entry.get("endDate")
        ]
        if business_id:
            match = bid == business_id
        else:
            match = any(normalize(n) == normalize(name) for n in names)
        if match:
            matches[bid] = result

    if len(matches) != 1:
        return None

    bid, result = next(iter(matches.items()))
    line = result.get("mainBusinessLine") or {}
    industry = next(
        (
            item.get("description")
            for item in line.get("descriptions", []) or []
            if str(item.get("languageCode")) == "1"
        ),
        None,
    )
    return {
        "business_id": bid,
        "entity_name": name,
        "industry": industry,
        "industry_code": line.get("type"),
        "source": API + "?" + urlencode({"businessId": bid}),
        "license": LICENSE,
    }


def main():
    source = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))
    companies = sorted(
        (dict(company) for company in source["companies"] if eligible(company)),
        key=lambda company: company["name"].casefold(),
    )
    matched = 0

    for company in companies:
        try:
            record = registry(company)
            if record is None:
                print(f"::warning::PRH/YTJ: ei yksiselitteista osumaa: {company['name']}")
                continue
            company["registry"] = record
            matched += 1
        except (OSError, ValueError, KeyError, TypeError) as error:
            print(f"::warning::PRH/YTJ: {company['name']}: {error}")

    output = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "demo": source.get("demo", False),
        "companies": companies,
        "news": [],
        "opportunities": [],
    }
    (DATA / "dashboard.json").write_text(
        json.dumps(output, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Dashboard: {len(companies)} eligible companies")
    print(f"PRH/YTJ: {matched}/{len(companies)} matched")


if __name__ == "__main__":
    main()

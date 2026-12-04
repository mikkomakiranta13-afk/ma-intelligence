# M&A Intelligence Dashboard (MVP)

Suomalaisten yritysten seurannan ensimmäinen GitHub Pages -projekti. Tumma, tummanvihreä käyttöliittymä.

## Käyttöönotto
1. Luo GitHubiin uusi julkinen repository, esimerkiksi `ma-intelligence`.
2. Lataa tämän ZIP-paketin sisältö repositoryn juureen (ei ZIP-tiedostoa sellaisenaan).
3. GitHubissa: Settings > Pages > Build and deployment > Source: GitHub Actions.
4. Actions-välilehdeltä suorita `Refresh company data` käsin tai odota ajastusta.
5. Sivusto julkaistaan osoitteeseen `https://KAYTTAJANIMI.github.io/ma-intelligence/`.

## Mitä ensimmäinen versio tekee?
- Julkaisee responsiivisen dashboardin GitHub Pagesiin.
- Näyttää yrityslistan, uutiset, mahdollisuudet ja yritysprofiilit.
- Suodattaa yritykset: viimeisin tilikauden tulos >= 1 M€, tai jos tulos puuttuu, liikevaihto >= 5 M€.
- Sulkee pois suuret pörssiyhtiöt `large_cap`-lipun perusteella.
- Päivittäinen GitHub Actions -työ klo 07.00 Suomen aikaa käynnistää päivityksen ja julkaisee sivuston.

## Tärkeä rajaus
Mukana on vain **selvästi merkittyä esimerkkidataa**. Automaattista Fonecta-hakua, uutisrajapintoja, omistajatietojen tarkistusta tai AI-analyysia ei ole vielä kytketty. Älä tulkitse demo-havaintoja todellisiksi.

Tietolähteiden käyttöehdot ja lisenssit tulee tarkistaa ennen automatisoitua keruuta. Julkiseen GitHub Pages -sivustoon ei saa tallentaa luottamuksellisia tietoja eikä API-avaimia.

## Rakenne
- `index.html`, `style.css`, `app.js`: staattinen dashboard
- `data/companies.json`: esimerkkiaineisto
- `scripts/refresh.py`: validoi ja suodattaa aineiston, luo `data/dashboard.json`
- `.github/workflows/daily.yml`: ajastus ja Pages-julkaisu

## Datan lisääminen
Lisää yrityksiä `data/companies.json`-tiedostoon. Tulos ja liikevaihto ilmoitetaan euroina. `net_income_eur: null` tarkoittaa, ettei tulostietoa ole saatavilla. `large_cap: true` rajaa yrityksen pois. Jokaiselle yritykselle voi lisätä lähteen ja tilikauden. Suorita `python scripts/refresh.py`.

## Jatkokehitys
1. Lisensoidut taloustietolähteet ja lähdekohtaiset adapterit.
2. Yritysuutisten keruu, deduplikointi ja muutoshistoria.
3. Lähteistetty AI-analyysi ja erilliset hypoteesit.
4. Tietokanta, kirjautuminen ja hälytykset.

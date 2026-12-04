const $ = selector => document.querySelector(selector);
let view = 'daily';
let data;

const headings = {
  daily: ['Päivän havainnot', 'Seurattavat yritykset', 'Julkisista lähteistä koottu pilottiaineisto.'],
  screener: ['Yritysseulonta', 'Yritystietokanta', 'Liikevaihto vähintään 10 M€. Suuret pörssiyhtiöt eivät kuulu seulontaan.'],
  opportunities: ['M&A-mahdollisuudet', 'Mahdolliset transaktioteemat', 'M&A-analyysiä ei ole vielä kytketty.'],
  profiles: ['Yritysprofiilit', 'Yrityskohtaiset profiilit', 'Liikevaihto ja PRH/YTJ-rekisteritiedot esitetään erikseen.']
};

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const eur = value =>
  (value / 1e6).toLocaleString('fi-FI', { maximumFractionDigits: 2 }) + ' M€';

function link(value, label) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') {
      return `<a style="color:inherit" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
    }
  } catch (_) {}
  return 'Ei saatavilla';
}

function registry(company) {
  const record = company.registry;
  if (!record) return '<p class="muted">Rekisteritietoja ei saatu tällä ajolla.</p>';
  const entity = record.entity_name && record.entity_name !== company.name
    ? ` (${esc(record.entity_name)})` : '';
  return `<p class="muted">
    Y-tunnus${entity}: ${esc(record.business_id)}<br>
    Rekisterin päätoimiala: ${esc(record.industry || record.industry_code || 'Ei ilmoitettu')}<br>
    Lähde: ${link(record.source, 'PRH:n avoin data / YTJ')} · ${link(record.license, 'CC BY 4.0')}
  </p>`;
}

function render() {
  const [title, section, description] = headings[view];
  $('#heading').textContent = title;
  $('#sectionTitle').textContent = section;
  $('#sectionDescription').textContent = description;
  if (!data) return;

  $('#count').textContent = data.companies.length;
  $('#newsCount').textContent = (data.news || []).length;
  $('#oppCount').textContent = (data.opportunities || []).length;

  if (view === 'opportunities') {
    $('#content').textContent = 'Ei vielä analysoituja M&A-havaintoja.';
    return;
  }

  const query = $('#search').value.trim().toLocaleLowerCase('fi-FI');
  const rows = data.companies.filter(company =>
    `${company.name} ${company.industry} ${company.registry?.business_id || ''}`
      .toLocaleLowerCase('fi-FI').includes(query)
  );

  if (!rows.length) {
    $('#content').textContent = 'Ei hakua vastaavia yrityksiä.';
    return;
  }

  if (view === 'profiles') {
    $('#content').innerHTML = `<div class="cards">${rows.map(company => `
      <div class="card">
        <h3>${esc(company.name)}</h3>
        <p>${esc(company.industry)}<br>Liikevaihto: ${eur(company.revenue_eur)}</p>
        <div class="muted">Tilikausi: ${esc(company.fiscal_year)} · ${esc(company.scope || '')} · ${link(company.source, 'Yhtiön julkaisu')}</div>
        ${registry(company)}
      </div>`).join('')}</div>`;
    return;
  }

  $('#content').innerHTML = `<table>
    <thead><tr><th>Yritys</th><th>Toimiala</th><th>Liikevaihto</th><th>Tilikausi</th><th>Lähde</th></tr></thead>
    <tbody>${rows.map(company => `<tr>
      <td>${esc(company.name)}</td><td>${esc(company.industry)}</td>
      <td>${eur(company.revenue_eur)}</td><td>${esc(company.fiscal_year)}</td>
      <td>${link(company.source, 'Yhtiön julkaisu')}</td>
    </tr>`).join('')}</tbody></table>`;
}

document.querySelectorAll('.nav button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.nav .active')?.classList.remove('active');
    button.classList.add('active');
    view = button.dataset.view;
    $('#search').value = '';
    $('#search').hidden = view === 'opportunities';
    render();
  });
});

$('#search').addEventListener('input', render);

fetch('data/dashboard.json', { cache: 'no-store' })
  .then(response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(result => { data = result; render(); })
  .catch(error => {
    $('#content').textContent = `Dataa ei voitu ladata: ${error.message}`;
  });

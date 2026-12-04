const $ = s => document.querySelector(s);
let view = 'daily';
let data = null;
const headings = {
  daily: ['Päivän havainnot', 'Seurattavat yritykset', 'Julkisista lähteistä koottu pilottiaineisto.'],
  screener: ['Yritysseulonta', 'Yritystietokanta', 'Liikevaihto vähintään 10 M€. Suuret pörssiyhtiöt eivät kuulu seulontaan.'],
  opportunities: ['M&A-mahdollisuudet', 'Mahdolliset transaktioteemat', 'M&A-analyysiä ei ole vielä kytketty.'],
  profiles: ['Yritysprofiilit', 'Yrityskohtaiset profiilit', 'Liikevaihto, tilikausi ja lähteet.']
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => (n / 1e6).toLocaleString('fi-FI', {maximumFractionDigits: 2}) + ' M€';
function sourceLink(source) {
  try {
    const u = new URL(source);
    if (u.protocol === 'https:') return `<a style="color:inherit" href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">Yhtiön julkaisu</a>`;
  } catch (_) {}
  return esc(source || 'Ei ilmoitettu');
}
function render() {
  const [title, section, desc] = headings[view];
  $('#heading').textContent = title;
  $('#sectionTitle').textContent = section;
  $('#sectionDescription').textContent = desc;
  if (!data) return;
  $('#count').textContent = data.companies.length;
  $('#newsCount').textContent = data.news.length;
  $('#oppCount').textContent = data.opportunities.length;
  if (view === 'opportunities') {
    $('#content').textContent = 'Ei vielä analysoituja M&A-havaintoja.';
    return;
  }
  const q = $('#search').value.trim().toLocaleLowerCase('fi-FI');
  const rows = data.companies.filter(c => `${c.name} ${c.industry}`.toLocaleLowerCase('fi-FI').includes(q));
  if (!rows.length) { $('#content').textContent = 'Ei hakua vastaavia yrityksiä.'; return; }
  if (view === 'profiles') {
    $('#content').innerHTML = '<div class="cards">'+rows.map(c => `<div class="card"><h3>${esc(c.name)}</h3><p>${esc(c.industry)}<br>Liikevaihto: ${eur(c.revenue_eur)}</p><div class="muted">Tilikausi: ${esc(c.fiscal_year)} · ${esc(c.scope || '')} · ${sourceLink(c.source)}</div></div>`).join('')+'</div>';
  } else {
    $('#content').innerHTML = '<table><thead><tr><th>Yritys</th><th>Toimiala</th><th>Liikevaihto</th><th>Tilikausi</th><th>Lähde</th></tr></thead><tbody>'+rows.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.industry)}</td><td>${eur(c.revenue_eur)}</td><td>${esc(c.fiscal_year)}</td><td>${sourceLink(c.source)}</td></tr>`).join('')+'</tbody></table>';
  }
}
document.querySelectorAll('.nav button').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.nav .active')?.classList.remove('active');
  button.classList.add('active');
  view = button.dataset.view;
  $('#search').value = '';
  $('#search').hidden = view === 'opportunities';
  render();
}));
$('#search').addEventListener('input', render);
fetch('data/dashboard.json').then(r => { if (!r.ok) throw Error('HTTP '+r.status); return r.json(); }).then(d => { data = d; render(); }).catch(e => { $('#content').textContent = 'Dataa ei voitu ladata: '+e.message; });

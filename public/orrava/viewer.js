// Read-only. Only the scheduled worker has permission to publish a turn.
const feed = 'https://raw.githubusercontent.com/mcrombie/Clashvergence/orrava-live/';
const mapId = 'e1a6c4d8859707f307b3842a04486fea071881a8efd33356e95018b8fe8055e5';
const fmt = n => n.toLocaleString();
const stamp = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
});
let head = null, page = null, currentFrame = null, tab = 'news';
let following = true, busy = false, online = true, pending = null, pollTimer;

const contents = 'https://api.github.com/repos/mcrombie/Clashvergence/contents/latest.json?ref=orrava-live';
let lastCheck = 0;

async function readEdition(year = null, checkContents = false) {
  const source = checkContents ? contents :
    feed + (year === null ? 'latest.json' : 'years/' + year + '.json');
  const response = await fetch(source, {
    signal: AbortSignal.timeout(15000), credentials: 'omit',
    headers: checkContents ? { Accept: 'application/vnd.github.raw+json' } : {},
    cache: year === null ? 'no-store' : 'default'
  });
  if (!response.ok) throw Error('Missing edition');
  const data = await response.json();
  if (data.format !== 1 || data.season !== 'orrava-1' || data.map !== mapId ||
      !Number.isSafeInteger(data.year) || data.year < 0 ||
      (year !== null && data.year !== year) ||
      !Number.isInteger(data.published) || !Number.isInteger(data.next) ||
      data.next !== data.slot + 3600 || !Array.isArray(data.events) ||
      !areas.every(([name]) => {
        const [owner, pop, unrest] = data.regions[name];
        return (owner === null || Object.hasOwn(data.names, owner)) &&
          Number.isFinite(pop) && Number.isFinite(unrest);
      })) throw Error('Unexpected edition');
  return data;
}

function show(data) {
  page = data;
  const keys = Object.keys(page.names);
  currentFrame = {
    keys, f: page.names,
    r: areas.map(([name]) => {
      const [who, pop, unrest] = page.regions[name];
      return [keys.indexOf(who) + 1, pop, unrest];
    })
  };
  $('tip').hidden = true;
  update();
}

function refreshClock() {
  const seconds = head ? head.next - Math.floor(Date.now() / 1000) : 0;
  const waiting = seconds <= 0;
  const signal = $('signal');
  signal.dataset.state = !online ? 'error' : !head || waiting ? 'wait' : 'live';
  const message = !online ? 'Reconnecting' : !head ? 'Connecting' :
    waiting ? 'Turn due' : 'Live · Year ' + fmt(head.year);
  if (signal.textContent !== message) signal.textContent = message;
  $('clock').textContent = !online ? 'Retrying automatically' :
    !head ? 'Checking the latest year' :
    waiting ? 'Awaiting the next result' :
    'Next turn due in ' + Math.floor(seconds / 60) + 'm ' + String(seconds % 60).padStart(2,'0') + 's';
}

function archiveControls() {
  if (!head || !page) return;
  $('edition').textContent = pending !== null ? 'Loading…' : following ? 'Current year' : 'Archive';
  $('year').textContent = 'Year ' + fmt(page.year);
  $('timeline').disabled = !head.year;
  $('timeline').max = head.year;
  $('timeline').value = pending ?? page.year;
  $('back').disabled = pending !== null || page.year === 0;
  $('forward').disabled = pending !== null || page.year >= head.year;
  $('live').disabled = following && pending === null;
  $('live').textContent = following ? 'Live' : 'Live · ' + head.year;
}

function notice(text = '') {
  $('notice').textContent = text;
  $('notice').hidden = !text;
}

async function poll() {
  if (busy) return;
  clearTimeout(pollTimer);
  if (document.hidden) return;
  busy = true;
  try {
    let data = await readEdition();
    // The raw file CDN can serve the same snapshot for five minutes. Once a
    // turn is due, check the published branch via the independent Contents
    // endpoint at most once a minute. Never request an unpublished year.
    const now = Date.now();
    if (now >= Math.max(data.next, head?.next || 0) * 1000 + 30000 && now - lastCheck >= 60000) {
      lastCheck = now;
      try {
        const fresh = await readEdition(null, true);
        if (fresh.year > data.year) data = fresh;
      } catch {
        // The public API may be rate limited. The primary feed remains usable.
      }
    }
    if (!online) notice();
    online = true;
    if (!head || data.year > head.year) {
      head = data;
      if (following && pending === null) show(head);
      else archiveControls();
    }
  } catch (error) {
    online = false;
    notice(head ? 'Live updates interrupted. The last verified record is still available.' :
      'The live record is unavailable. You can explore the geography while we reconnect.');
  } finally {
    busy = false;
    refreshClock();
    const untilDue = head ? head.next * 1000 - Date.now() : 0;
    const delay = !online || untilDue <= 0 ? 20000 : Math.min(90000, untilDue + 6000);
    pollTimer = setTimeout(poll, delay);
  }
}

async function browse(year) {
  if (!head || !Number.isSafeInteger(year) || year < 0 || year > head.year) return;
  if (online) notice();
  if (year === head.year) {
    pending = null;
    following = true;
    show(head);
    return;
  }
  pending = year;
  archiveControls();
  try {
    const data = await readEdition(year);
    if (pending !== year) return;
    following = false;
    pending = null;
    show(data);
  } catch {
    if (pending !== year) return;
    pending = null;
    if (following) show(head);
    archiveControls();
    notice('Year ' + year + ' could not be loaded. Try again or return to Live.');
  }
}

const identity = key => key ? page.names[key] || key : 'Unclaimed';
const ownerAt = i => identity(page.regions[areas[i][0]][0]);
const marker = key => '<i style="--hue:' + countryHue(currentFrame.keys.indexOf(key) + 1) + '"></i>';
const jump = i => '<button class="jump" data-place="' + i + '">' + esc(areas[i][0]) + '</button>';
const stat = (value, title) => '<div><strong>' + fmt(value) + '</strong><small>' + title + '</small></div>';

function row(i, title, description, who = null) {
  const tag = i < 0 ? 'div' : 'button';
  return '<' + tag + ' class="item" data-place="' + i + '">' +
    (who && Object.hasOwn(page.names, who) ? marker(who) : '<i></i>') +
    '<span><b>' + esc(title) + '</b><small>' + esc(description) + '</small></span>' +
    (i < 0 ? '' : '<span aria-hidden="true">›</span>') + '</' + tag + '>';
}

function eventRow([kind, region, who]) {
  const i = entry(region);
  if (kind === 'band_migration' && who && i >= 0) {
    const origin = Object.keys(page.previous).find(name =>
      page.previous[name][0] === who && page.regions[name][0] !== who);
    return row(i, identity(who), origin ? origin + ' → ' + region : 'Moved to ' + region, who);
  }
  return row(i, label(kind), [who && identity(who), region].filter(Boolean).join(' · '), who);
}

function record(holders) {
  if (tab === 'bands') {
    const ordered = [...holders].sort((a,b) => b[1].length - a[1].length ||
      identity(a[0]).localeCompare(identity(b[0])));
    return '<h2>Landholders</h2>' + (ordered.map(([who, places]) => {
      const first = places[0];
      const description = places.length === 1 ? areas[first][0] + ' · ' + areas[first][1] :
        places.length + ' provinces · ' + fmt(places.reduce((s,i) => s + currentFrame.r[i][1],0)) + ' people';
      return row(first, identity(who), description, who);
    }).join('') || '<p>No faction holds land.</p>');
  }
  if (page.year === 0) {
    return '<h2>The founding</h2><p>Seventeen bands have made camp across six continents. Their first journeys begin with the next turn.</p>' +
      [...holders].map(([who,[i]]) => row(i, areas[i][0], identity(who) + ' · ' + areas[i][1], who)).join('');
  }
  const shifts = Object.keys(page.previous).filter(n => page.previous[n][0] !== page.regions[n][0]);
  const migrations = page.events.filter(([kind]) => kind === 'band_migration').length;
  const summary = migrations ? migrations + (migrations === 1 ? ' band moved camp' : ' bands moved camp') :
    shifts.length + (shifts.length === 1 ? ' change of control' : ' changes of control');
  return '<h2>' + summary + '</h2><p>' + fmt(page.events.length) + ' recorded ' +
    (page.events.length === 1 ? 'event' : 'events') + ' · ' + page.wars + ' active ' +
    (page.wars === 1 ? 'war' : 'wars') + '</p>' +
    (page.events.map(eventRow).join('') || '<p>No events recorded this year.</p>') +
    (shifts.length ? '<h3>Changes of control</h3>' + shifts.map(n =>
      row(entry(n), n, identity(page.previous[n][0]) + ' → ' + identity(page.regions[n][0]), page.regions[n][0])).join('') : '');
}

function province(i) {
  const [name, continent, , size, climate, terrain, resources, features, adjacent] = areas[i];
  const info = ['<button class="return" data-place="-1">← World view</button>',
    '<h2>' + esc(name) + '</h2><p>' + esc(continent) + ' · ' + esc(climates[climate] || climate) + '</p>'];
  if (page) {
    const [who, pop, unrest] = page.regions[name];
    const previous = page.previous[name];
    info.push('<h3>' + (who ? marker(who) : '') + esc(identity(who)) + '</h3>',
      '<p>Population ' + fmt(pop) + ' · Unrest ' + fmt(unrest) + '</p>');
    if (previous && previous[0] !== who) info.push('<p>Previously ' + esc(identity(previous[0])) + '</p>');
    info.push(...page.events.filter(e => e[1] === name).map(eventRow));
    if (who) {
      const others = areas.flatMap(([n],k) => k !== i && page.regions[n][0] === who ? [k] : []);
      if (others.length) info.push('<h3>Also held by this faction</h3>', others.map(jump).join(' '));
    }
  }
  info.push('<h3>Landscape</h3><p>' + features.map(f => esc(label(f))).join(' · ') + '</p>');
  const cover = Object.entries(terrain).sort((a,b) => b[1] - a[1]).slice(0,3)
    .map(([t,n]) => esc(label(t)) + ' ' + Math.round(100 * n / size) + '%');
  info.push('<p>' + cover.join(' &middot; ') + '<br>Resources ' + resources + ' / 4</p>');
  if (placeRivers[i].length) info.push('<p>Waterways · ' + esc(placeRivers[i].join(', ')) + '</p>');
  if (adjacent.length) info.push('<h3>Land borders</h3>', adjacent.map(jump).join(' '));
  const routes = G.passages.filter(([,a,b]) => a === i || b === i);
  if (routes.length) info.push('<h3>Sea crossings</h3>', ...routes.map(([n,a,b]) =>
    '<p>' + esc(n) + ' → ' + jump(a === i ? b : a) + '</p>'));
  return info.join('');
}

function update() {
  const holders = new Map();
  if (page) {
    let population = 0, held = 0;
    areas.forEach(([name], i) => {
      const [who, pop] = page.regions[name];
      population += pop;
      if (!who) return;
      held++;
      if (!holders.has(who)) holders.set(who, []);
      holders.get(who).push(i);
    });
    $('stamp').textContent = stamp.format(page.published * 1000);
    $('stamp').dateTime = new Date(page.published * 1000).toISOString();
    $('stats').innerHTML = stat(holders.size, 'Landholders') + stat(held, 'Provinces held') + stat(population, 'Population');
    archiveControls();
  }
  for (const id of ['news','bands']) $(id).setAttribute('aria-pressed', controls.focus < 0 && tab === id);
  $('detail').innerHTML = controls.focus >= 0 ? province(controls.focus) :
    page ? record(holders) : '<p>Waiting for the current year…</p>';
  $('detail').scrollTop = 0;
  redraw();
}

for (const id of ['news','bands']) $(id).onclick = () => { tab = id; choose(-1); };
$('detail').onclick = e => {
  const target = e.target.closest('button[data-place]');
  if (target) {
    choose(Number(target.dataset.place));
    if ($('plate').getBoundingClientRect().top < 0) $('atlas').scrollIntoView();
  }
};
$('about').onclick = () => $('info').showModal();
$('back').onclick = () => browse(page.year - 1);
$('forward').onclick = () => browse(page.year + 1);
$('live').onclick = () => browse(head.year);
$('timeline').oninput = e => { $('year').textContent = 'Year ' + fmt(Number(e.target.value)); };
$('timeline').onchange = e => browse(Number(e.target.value));
document.addEventListener('visibilitychange', poll);
window.addEventListener('online', poll);
window.addEventListener('pageshow', poll);
setInterval(refreshClock, 1000);
poll();
drawAtlas();

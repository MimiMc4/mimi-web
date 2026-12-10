
const DATA_URL = '/log_data/data.json';

const DATE_LABEL = {
    anime: 'watched',
    manga: 'read',
    game: 'played',
    movie: 'watched',
    vn: 'read',
    book: 'read',
};

const BADGES = {
    star: '★',
    rewatch: '↺',
    drop: '×',
};

const list = document.getElementById('review-list');
const emptyMsg = document.getElementById('review-empty');
const tabs = document.querySelectorAll('.review-tab');
const yearTpl = document.getElementById('year-template');
const entryTpl = document.getElementById('review-template');

let reviews = [];

function buildEntry(r) {
    const entry = entryTpl.content.firstElementChild.cloneNode(true);
    const toggle = entry.querySelector('.review-toggle');
    const body = entry.querySelector('.review-body');

    // Header
    entry.querySelector('.review-title').textContent = r.title;
    entry.querySelector('.review-release').textContent = r.release ?? '';
    entry.querySelector('.review-creator').textContent = r.creator ?? '';
    if (!r.nsfw) entry.querySelector('.review-age-warning').remove();

    const thumb = entry.querySelector('.review-thumb');
    thumb.src = r.cover;

    for (const key of r.badges ?? []) {
        const span = document.createElement('span');
        span.className = `badge ${key}`;
        span.textContent = BADGES[key];
        entry.querySelector('.review-badges').append(span);
    }

    if (!r.text?.length) {
        toggle.disabled = true;
        body.remove();
        return entry;
    }

    // Review
    const shot = entry.querySelector('.review-screenshot');
    if (r.screenshot) shot.src = r.screenshot;
    else shot.remove();

    // Fecha + meta
    const rows = [[DATE_LABEL[r.type] ?? 'Date', r.date.split('-').reverse().join('-')]];
    for (const [label, value] of Object.entries(r.meta ?? {})) {
        rows.push([label, value]);
    }
    for (const [label, value] of rows) {
        const row = document.createElement('div');
        row.innerHTML = `<dt></dt><dd></dd>`;
        row.querySelector('dt').textContent = label;
        row.querySelector('dd').textContent = value;
        entry.querySelector('.review-meta').append(row);
    }

    // Texto de la review
    for (const para of r.text) {
        const p = document.createElement('p');
        p.innerHTML = para;
        entry.querySelector('.review-text').append(p);
    }

    return entry;
}

function render(type) {
    const shown = reviews
        .filter(r => type === 'all' || r.type === type)
        .sort((a, b) => b.date.localeCompare(a.date));

    list.replaceChildren();
    list.hidden = shown.length === 0;
    emptyMsg.hidden = shown.length > 0;

    let group, year;
    for (const r of shown) {
        if (r.date.slice(0, 4) !== year) {
            year = r.date.slice(0, 4);
            group = yearTpl.content.firstElementChild.cloneNode(true);
            group.querySelector('.year-heading').textContent = year;
            list.append(group);
        }
        group.append(buildEntry(r));
    }
}

function setOpen(entry, open) {
    entry.classList.toggle('is-open', open);
}

const katamariSound = new Audio('/audio/playful-punk.mp3');

function katamariGamble(entry) {

    if (entry.querySelector('.review-title').textContent === 'Katamari Damacy') {
        const shot = entry.querySelector('.review-screenshot');

        // guarda la captura original la primera vez y la restaura en cada apertura
        shot.dataset.original ??= shot.getAttribute('src');
        shot.src = shot.dataset.original;

        // Lanzar moneda
        if (Math.random() < 0.40) {
            const shot = entry.querySelector('.review-screenshot');
            shot.src = "/log_data/img/playful_punk.gif";

            if (katamariSound.paused) {
                katamariSound.play();
            }
        }


    }
}

// abrir y cerrar entradas
list.addEventListener('click', e => {
    const entry = e.target.closest('.review-entry');
    if (!entry || !e.target.closest('.review-toggle')) return;

    const open = !entry.classList.contains('is-open');
    list.querySelectorAll('.is-open').forEach(el => setOpen(el, false));
    setOpen(entry, open);

    if (open) {
        katamariGamble(entry);
    }
});

// tabs
tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.toggle('is-active', t === tab));
    render(tab.dataset.type);
}));

reviews = await(await fetch(DATA_URL)).json();
render('all');
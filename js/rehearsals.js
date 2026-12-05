// Weekly Choir Rehearsals
const REHEARSALS_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vQRyPR_0QA3RtGI1VPH_loJ526rdyCtWnceMTfKJjZN2F6KMVG0QEXIYnoavEcbKRXLOeDQwYR39ID-/pub?gid=187419079&single=true&output=csv';

function parseRehearsalsCSV(text) {
  return text.trim().split(/\r?\n/).map(line => {
    const cells = [];
    let cur = '', inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') { inQuotes = !inQuotes; }
      else if (ch === ',' && !inQuotes) { cells.push(cur); cur = ''; }
      else { cur += ch; }
    }
    cells.push(cur);
    return cells;
  });
}

async function loadRehearsals() {
  const container = document.getElementById('rehearsals-list');
  if (!container) return;

  try {
    const response = await fetch(REHEARSALS_CSV_URL + '&v=' + Date.now());
    const csvText = await response.text();
    const rows = parseRehearsalsCSV(csvText);

    const sessions = [];
    let currentSession = null;

    rows.forEach((cols, idx) => {
      const colA = (cols[0] || '').trim();
      const colB = (cols[1] || '').trim();
      const colC = (cols[2] || '').trim();
      const colD = (cols[3] || '').trim();

      // Skip blank separator rows or an optional "Date" header in row 1
      if (!colA && !colB && !colC) return;
      if (idx === 0 && colA.toLowerCase() === 'date') return;

      // Any row with text in Column A starts a new rehearsal header block
      if (colA) {
        currentSession = {
          date: colA,
          time: colB,
          location: colC,
          isoDate: colD,
          items: []
        };
        sessions.push(currentSession);
      } else if (colB && currentSession) {
        // Strip leading "1. " if pasted with numbers so <ol> doesn't double-number
        currentSession.items.push(colB.replace(/^\d+\.\s*/, ''));
      }
    });

    if (sessions.length === 0) {
      container.innerHTML = `<p style="color: #6b7280; font-size: 0.9rem;">No rehearsals scheduled.</p>`;
      return;
    }

    container.innerHTML = sessions.map(session => {
      const listHtml = session.items.length
        ? `<ol class="rehearsal-list">${session.items.map(item => `<li>${item}</li>`).join('')}</ol>`
        : '';

      return `
        <div class="rehearsal-block"${session.isoDate ? ` data-date="${session.isoDate}"` : ''}>
          <div class="date-item">
            <span class="date-col">${session.date}</span>
            <span class="time-col">${session.time}</span>
            <span class="event-col">${session.location}</span>
            <span class="dress-col"></span>
          </div>
          ${listHtml}
        </div>
      `;
    }).join('');

    if (typeof hidePastEvents === 'function') {
      hidePastEvents();
    }
  } catch (err) {
    console.error('Failed to load Rehearsals from Google Sheet:', err);
  }
}

document.addEventListener('DOMContentLoaded', loadRehearsals);

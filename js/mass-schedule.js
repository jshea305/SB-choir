document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('schedule-container');
  if (!container) return;

  const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQRyPR_0QA3RtGI1VPH_loJ526rdyCtWnceMTfKJjZN2F6KMVG0QEXIYnoavEcbKRXLOeDQwYR39ID-/pub?gid=0&single=true&output=csv';

  // Local YYYY-MM-DD for hiding past events
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  fetch(SHEET_CSV_URL)
    .then(res => res.text())
    .then(csv => {
      const rows = parseCSV(csv).slice(1); // Skip Row 1 headers (Row, Column A, Column B, Column C)
      const schedule = [];
      let currentBlock = null;

      rows.forEach(cols => {
        // Ignore Column A (row numbers); read Columns B, C, D
        const colB = (cols[1] || '').trim();
        const colC = (cols[2] || '').trim();
        const colD = (cols[3] || '').trim();

        // Skip completely blank separator rows (e.g., Row 12)
        if (!colB && !colC && !colD) return;

        // A row with text in Column B and empty Columns C & D is either a Date Heading or Liturgical Title
        if (colB && !colC && !colD) {
          const parsedDate = extractIsoDate(colB, now);
          if (parsedDate) {
            // Start a new weekend/Mass card
            currentBlock = {
              date: parsedDate,
              displayDate: colB,
              liturgicalTitle: '',
              songs: []
            };
            schedule.push(currentBlock);
          } else if (currentBlock && !currentBlock.liturgicalTitle) {
            // Second header line is the Liturgical Title
            currentBlock.liturgicalTitle = colB;
          }
        } else if (currentBlock) {
          // Song row (Part | Title | Ref)
          currentBlock.songs.push({
            part: colB,
            title: colC,
            ref: colD
          });
        }
      });

      // Filter out past events and render cards
      const upcoming = schedule.filter(weekend => weekend.date >= today);

      container.innerHTML = upcoming.map(weekend => `
        <div class="weekend-card" data-date="${weekend.date}">
          <div class="card-header">
            <h2>${weekend.displayDate}</h2>
            <div class="liturgical-title">${weekend.liturgicalTitle}</div>
          </div>
          <div class="song-list">
            ${weekend.songs.map(song => `
              <div class="song-item"><span class="part-name">${song.part}</span><span class="song-title">${song.title}</span><span class="hymnal-ref">${song.ref}</span></div>
            `).join('')}
          </div>
        </div>
      `).join('');
    })
    .catch(err => console.error('Error loading schedule from Google Sheet:', err));

  // Extracts YYYY-MM-DD from headings like "December 6th/7th" or "December 8th (Tue) — 7:00 PM"
  function extractIsoDate(text, refDate) {
    const months = [
      'january', 'february', 'march', 'april', 'may', 'june',
      'july', 'august', 'september', 'october', 'november', 'december'
    ];
    const lower = text.toLowerCase();
    const monthIdx = months.findIndex(m => lower.includes(m));
    if (monthIdx === -1) return null;

    // Strip time strings like "7:00 PM" before grabbing day numbers
    const withoutTime = text.replace(/\d{1,2}:\d{2}\s*(?:am|pm)?/gi, '');
    const dayMatches = withoutTime.match(/\d{1,2}/g);
    if (!dayMatches) return null;

    // Use the Sunday/second date if a weekend range (e.g., "6th/7th" -> "7")
    const dayNum = dayMatches.length > 1 ? dayMatches[1] : dayMatches[0];
    let year = refDate.getFullYear();

    // Handle December -> January year rollover automatically
    if (refDate.getMonth() >= 10 && monthIdx <= 1) {
      year += 1;
    }

    return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
  }

  // Handles commas inside quoted cells cleanly
  function parseCSV(text) {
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
});


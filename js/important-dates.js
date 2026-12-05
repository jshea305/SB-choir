// Important Dates
const IMPORTANT_DATES_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vQRyPR_0QA3RtGI1VPH_loJ526rdyCtWnceMTfKJjZN2F6KMVG0QEXIYnoavEcbKRXLOeDQwYR39ID-/pub?output=csv';

async function loadImportantDates() {
  const container = document.getElementById('important-dates-list');
  if (!container) return;

  try {
    const response = await fetch(IMPORTANT_DATES_CSV_URL + '&v=' + Date.now());
    const csvText = await response.text();
    const rows = parseCSV(csvText).slice(1); // Skip Row 1 header

    const validRows = rows.filter(cols => (cols[0] || '').trim() || (cols[2] || '').trim());

    if (validRows.length === 0) {
      container.innerHTML = `<p style="color: #6b7280; font-size: 0.9rem;">No upcoming important dates.</p>`;
      return;
    }

    container.innerHTML = validRows.map(cols => {
      const dateText  = (cols[0] || '').trim();
      const timeText  = (cols[1] || '').trim();
      const eventText = (cols[2] || '').trim();
      const dressText = (cols[3] || '').trim();
      const isoDate   = (cols[4] || '').trim();

      return `
        <div class="date-item"${isoDate ? ` data-date="${isoDate}"` : ''}>
          <span class="date-col">${dateText}</span>
          <span class="time-col">${timeText}</span>
          <span class="event-col">${eventText}</span>
          <span class="dress-col">${dressText}</span>
        </div>
      `;
    }).join('');

    // Re-run past-event hiding if defined on the page
    if (typeof hidePastEvents === 'function') {
      hidePastEvents();
    }
  } catch (err) {
    console.error('Failed to load Important Dates from Google Sheet:', err);
  }
}

document.addEventListener('DOMContentLoaded', loadImportantDates);

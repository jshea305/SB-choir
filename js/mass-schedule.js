document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('schedule-container');
  if (!container) return;

  // Get today's date in local YYYY-MM-DD format
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  fetch('data/schedule.json')
    .then(res => res.json())
    .then(schedule => {
      // Keep only events happening today or in the future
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
    .catch(err => console.error('Error loading schedule:', err));
});

<div id="schedule-container"></div>

<script>
  document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('schedule-container');
    if (!container) return;

    fetch('data/schedule.json')
      .then(res => res.json())
      .then(schedule => {
        container.innerHTML = schedule.map(weekend => `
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

        if (typeof hidePastEvents === 'function') hidePastEvents();
      })
      .catch(err => console.error('Error loading schedule:', err));
  });
</script>

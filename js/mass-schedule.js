const htmlCards = schedule.map(weekend => {
  const songItemsHtml = weekend.songs.map(song => `
        <div class="song-item"><span class="part-name">${song.part}</span><span class="song-title">${song.title}</span><span class="hymnal-ref">${song.ref}</span></div>`
  ).join('');

  return `
    <div class="weekend-card" data-date="${weekend.date}">
      <div class="card-header">
        <h2>${weekend.displayDate}</h2>
        <div class="liturgical-title">${weekend.liturgicalTitle}</div>
      </div>
      <div class="song-list">${songItemsHtml}
      </div>
    </div>`;
}).join('\n');

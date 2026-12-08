let allEvents = [];
let favorites = JSON.parse(localStorage.getItem('portalFavorites')) || [];

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  
  const eventsContainer = document.getElementById('events-container');
  const favoritesContainer = document.getElementById('favorites-container');
  const membershipForm = document.getElementById('membership-form');

  if (eventsContainer) {
    loadEvents();
    document.getElementById('category-filter').addEventListener('change', filterEvents);
    document.getElementById('search-input').addEventListener('input', filterEvents);
  }

  if (favoritesContainer) {
    renderFavorites();
  }

  if (membershipForm) {
    membershipForm.addEventListener('submit', handleFormSubmit);
  }
});

function initTheme() {
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portalTheme');

  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    if (themeBtn) themeBtn.textContent = 'Aydınlık Tema';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      localStorage.setItem('portalTheme', isDark ? 'dark' : 'light');
      themeBtn.textContent = isDark ? 'Aydınlık Tema' : 'Karanlık Tema';
    });
  }
}

async function loadEvents() {
  const container = document.getElementById('events-container');
  const statusEl = document.getElementById('status-message');

  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error('Veri dosyası yüklenemedi.');
    }
    allEvents = await response.json();
    renderEvents(allEvents, container);
  } catch (error) {
    statusEl.textContent = 'Etkinlikler yüklenirken bir hata oluştu. Lütfen yerel sunucu veya GitHub Pages üzerinden açın.';
    statusEl.className = 'form-message error-text';
  }
}

function renderEvents(eventsList, container) {
  container.innerHTML = '';

  if (eventsList.length === 0) {
    container.innerHTML = '<p>Aradığınız kriterlere uygun etkinlik bulunamadı.</p>';
    return;
  }

  for (let i = 0; i < eventsList.length; i++) {
    const ev = eventsList[i];
    const isFav = favorites.some(item => item.id === ev.id);

    const article = document.createElement('article');
    article.className = 'card';
    article.innerHTML = `
      <div>
        <span class="badge">${ev.category}</span>
        <h3>${ev.title}</h3>
        <p><strong>Kulüp:</strong> ${ev.club}</p>
        <p><strong>Tarih:</strong> ${ev.date}</p>
        <p><strong>Yer:</strong> ${ev.location}</p>
        <p><strong>Kontenjan:</strong> ${ev.capacity} Kişi</p>
      </div>
      <button class="btn" onclick="toggleFavorite(${ev.id})">
        ${isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
      </button>
    `;
    container.appendChild(article);
  }
}

function filterEvents() {
  const category = document.getElementById('category-filter').value;
  const searchTerm = document.getElementById('search-input').value.toLowerCase();

  const filtered = allEvents.filter(ev => {
    const matchesCategory = category === 'Tümü' || ev.category === category;
    const matchesSearch = ev.title.toLowerCase().includes(searchTerm) || ev.club.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  const container = document.getElementById('events-container');
  renderEvents(filtered, container);
}

function toggleFavorite(eventId) {
  const index = favorites.findIndex(item => item.id === eventId);

  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    const foundEvent = allEvents.find(item => item.id === eventId);
    if (foundEvent) {
      favorites.push(foundEvent);
    }
  }

  localStorage.setItem('portalFavorites', JSON.stringify(favorites));

  const eventsContainer = document.getElementById('events-container');
  const favoritesContainer = document.getElementById('favorites-container');

  if (eventsContainer) filterEvents();
  if (favoritesContainer) renderFavorites();
}

function renderFavorites() {
  const container = document.getElementById('favorites-container');
  container.innerHTML = '';

  if (favorites.length === 0) {
    container.innerHTML = '<p>Henüz favori etkinlik eklemediniz.</p>';
    return;
  }

  favorites.forEach(ev => {
    const article = document.createElement('article');
    article.className = 'card';
    article.innerHTML = `
      <div>
        <span class="badge">${ev.category}</span>
        <h3>${ev.title}</h3>
        <p><strong>Kulüp:</strong> ${ev.club}</p>
        <p><strong>Tarih:</strong> ${ev.date}</p>
      </div>
      <button class="btn" onclick="toggleFavorite(${ev.id})">Favorilerden Çıkar</button>
    `;
    container.appendChild(article);
  });
}

function handleFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('fullname').value.trim();
  const studentId = document.getElementById('student-id').value.trim();
  const email = document.getElementById('email').value.trim();
  const club = document.getElementById('club-select').value;
  const feedback = document.getElementById('form-feedback');

  if (name.length < 3) {
    feedback.textContent = 'Lütfen geçerli bir ad ve soyad giriniz (en az 3 karakter).';
    feedback.className = 'form-message error-text';
    return;
  }

  if (!/^\d{9}$/.test(studentId)) {
    feedback.textContent = 'Öğrenci numarası 9 haneli rakamlardan oluşmalıdır.';
    feedback.className = 'form-message error-text';
    return;
  }

  if (!email.includes('@') || !email.includes('.')) {
    feedback.textContent = 'Lütfen geçerli bir e-posta adresi giriniz.';
    feedback.className = 'form-message error-text';
    return;
  }

  feedback.textContent = `${name}, ${club} üyelik başvurunuz başarıyla alınmıştır!`;
  feedback.className = 'form-message success-text';
  document.getElementById('membership-form').reset();
}
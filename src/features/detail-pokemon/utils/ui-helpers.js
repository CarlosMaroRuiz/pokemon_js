export class UiHelper {
  static showLoading(elements, isLoading) {
    if (isLoading) {
      elements.loadingContainer.style.display = 'flex';
      elements.pokemonDetail.style.display = 'none';
      elements.evolutionSection.style.display = 'none';
      elements.movesSection.style.display = 'none';
      elements.locationsSection.style.display = 'none';
    } else {
      elements.loadingContainer.style.display = 'none';
      elements.pokemonDetail.style.display = 'block';
      elements.evolutionSection.style.display = 'block';
      elements.movesSection.style.display = 'block';
      elements.locationsSection.style.display = 'block';
    }
  }
  
  static showError(container, message, backUrl = '../pokemones.html') {
    container.innerHTML = `
      <div class="error-message">
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#ff6b6b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p>${message}</p>
        <button onclick="location.href='${backUrl}'" class="back-button">Volver a la lista</button>
      </div>
    `;
  }
  
  static setupBackToTopButton(button) {
    if (!button) return;
    
    // Botón de volver arriba
    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Controlar visibilidad
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        button.classList.add('visible');
      } else {
        button.classList.remove('visible');
      }
    });
  }
}
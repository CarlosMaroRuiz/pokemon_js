/**
 * Componente para mostrar una tarjeta de Pokémon con redirección a página de detalle
 */
export class PokemonCardComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._pokemon = null;
  }

  connectedCallback() {
    this.render();
  }

  render() {
    const styles = `
      :host {
        display: block;
        margin: 10px;
      }
      
      .pokemon-card {
        background: rgba(255, 255, 255, 0.8);
        border-radius: 15px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        padding: 15px;
        text-align: center;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
        cursor: pointer;
        width: 180px;
        height: 220px;
      }
      
      .pokemon-card:hover {
        transform: translateY(-10px);
        box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
      }
      
      .pokemon-id {
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.5);
        color: white;
        padding: 3px 8px;
        border-radius: 10px;
        font-size: 12px;
      }
      
      .image-container {
        height: 140px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        margin-bottom: 10px;
      }
      
      .pokemon-image {
        max-width: 120px;
        max-height: 120px;
        filter: drop-shadow(0 5px 10px rgba(0, 0, 0, 0.2));
      }
      
      .pokemon-name {
        font-size: 18px;
        font-weight: bold;
        margin: 10px 0 5px 0;
        color: #333;
      }
      
      /* Estado de carga */
      .loading-shimmer {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite linear;
        border-radius: 10px;
      }
      
      .image-loading {
        width: 120px;
        height: 120px;
      }
      
      .name-loading {
        height: 18px;
        width: 80%;
        margin: 10px auto 5px auto;
      }
      
      @keyframes loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
      
      /* Responsivo */
      @media (max-width: 768px) {
        .pokemon-card {
          width: 150px;
          height: 180px;
        }
        
        .image-container {
          height: 100px;
        }
        
        .pokemon-image {
          max-width: 90px;
          max-height: 90px;
        }
      }
    `;
    
    // Determinar si mostrar estado de carga
    let content;
    
    if (!this._pokemon) {
      // Estado de carga
      content = `
        <div class="image-container">
          <div class="image-loading loading-shimmer"></div>
        </div>
        <div class="name-loading loading-shimmer"></div>
      `;
    } else {
      // Datos del Pokémon
      const id = this._pokemon.id || '0';
      const name = this._pokemon.name || 'Pokemon';
      const imageUrl = this._pokemon.imageUrl || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
      
      // Capitalizar primera letra
      const displayName = name.charAt(0).toUpperCase() + name.slice(1);
      
      content = `
        <div class="pokemon-id">#${id}</div>
        <div class="image-container">
          <img src="${imageUrl}" alt="${name}" class="pokemon-image">
        </div>
        <div class="pokemon-name">${displayName}</div>
      `;
    }
    
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="pokemon-card">
        ${content}
      </div>
    `;
    
    // Añadir eventos
    if (this._pokemon) {
      const card = this.shadowRoot.querySelector('.pokemon-card');
      card.addEventListener('click', () => this._navigateToDetail());
    }
  }
  
  // Método para navegar a la página de detalle
  _navigateToDetail() {
    if (!this._pokemon) return;
    
    // Detectar la estructura de carpetas actual
    const currentPath = window.location.pathname;
    
    // Si estamos en /src/features/pokemones/
    if (currentPath.includes('/features/pokemones/')) {
      // Navegamos a la carpeta hermana /src/features/detail-pokemon/
      const parentPath = currentPath.substring(0, currentPath.lastIndexOf('/pokemones/') + 1);
      const detailPath = `${parentPath}detail-pokemon/index.html?id=${this._pokemon.id}`;
      window.location.href = detailPath;
    } 
    // Si estamos en la raíz o en otra ubicación
    else {
      // Usamos una ruta más genérica
      window.location.href = `/src/features/detail-pokemon/index.html?id=${this._pokemon.id}`;
    }
  }
  
  // Setter para el objeto Pokémon
  set pokemon(data) {
    this._pokemon = data;
    this.render();
  }
  
  get pokemon() {
    return this._pokemon;
  }
}

// Registrar el componente
customElements.define('pokemon-card', PokemonCardComponent);
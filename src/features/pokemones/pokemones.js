import { PokemonService } from './services/pokemon.service.js';
import './iu/components/pokemon-card.component.js';

// Clase principal para manejar la aplicación
class PokemonApp {
  constructor() {
    // Inicializar el servicio de Pokémon
    this.pokemonService = new PokemonService();
    
    // Estado de la aplicación
    this.state = {
      currentPage: 1,
      itemsPerPage: 20,
      totalPages: 40, // Aprox. 800 Pokémon / 20 por página
      view: 'grid', // 'grid' o 'list'
      sortBy: 'id', // 'id' o 'name'
      searchQuery: '',
      isLoading: true
    };
    
    // Referencias a elementos del DOM
    this.elements = {
      pokemonGrid: document.getElementById('pokemon-grid'),
      prevPageBtn: document.getElementById('prev-page'),
      nextPageBtn: document.getElementById('next-page'),
      pageIndicator: document.getElementById('page-indicator'),
      searchInput: document.getElementById('search-input'),
      searchButton: document.getElementById('search-button'),
      sortSelect: document.getElementById('sort-select'),
      gridViewBtn: document.getElementById('grid-view'),
      listViewBtn: document.getElementById('list-view'),
      backToTopBtn: document.getElementById('back-to-top')
    };
    
    // Inicializar eventos y cargar datos iniciales
    this.init();
  }
  
  // Inicializar la aplicación
  async init() {
    // Configurar event listeners
    this.setupEventListeners();
    
    // Cargar la primera página de Pokémon
    await this.loadPokemonPage();
    
    // Mostrar el botón de volver arriba según el scroll
    this.handleScrollForBackToTop();
    
    // Aplicar animaciones iniciales con retraso para escalonar
    this.staggerAnimations();
  }
  
  // Configurar todos los event listeners
  setupEventListeners() {
    // Navegación de páginas
    this.elements.prevPageBtn.addEventListener('click', () => this.navigateToPage(-1));
    this.elements.nextPageBtn.addEventListener('click', () => this.navigateToPage(1));
    
    // Búsqueda
    this.elements.searchButton.addEventListener('click', () => this.handleSearch());
    this.elements.searchInput.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') this.handleSearch();
    });
    
    // Ordenar
    this.elements.sortSelect.addEventListener('change', () => {
      this.state.sortBy = this.elements.sortSelect.value;
      this.loadPokemonPage();
    });
    
    // Cambio de vista
    this.elements.gridViewBtn.addEventListener('click', () => this.changeView('grid'));
    this.elements.listViewBtn.addEventListener('click', () => this.changeView('list'));
    
    // Botón de volver arriba
    this.elements.backToTopBtn.addEventListener('click', () => this.scrollToTop());
    
    // Escuchar cambios en la URL (para navegación con historial)
    window.addEventListener('popstate', (event) => {
      if (event.state) {
        this.state = { ...this.state, ...event.state };
        this.loadPokemonPage();
      }
    });
  }
  
  // Cargar una página de Pokémon
  async loadPokemonPage() {
    try {
      this.showLoading(true);
      
      // Calcular offset para paginación
      const offset = (this.state.currentPage - 1) * this.state.itemsPerPage;
      
      // Obtener los datos de la API
      let pokemonList;
      
      if (this.state.searchQuery) {
        // Si hay búsqueda, filtrar
        pokemonList = await this.pokemonService.searchPokemon(this.state.searchQuery);
        
        // Actualizar paginación para resultados de búsqueda
        this.state.totalPages = Math.ceil(pokemonList.length / this.state.itemsPerPage);
        
        // Aplicar paginación manualmente
        const start = offset;
        const end = start + this.state.itemsPerPage;
        pokemonList = pokemonList.slice(start, end);
      } else {
        // Si no hay búsqueda, obtener página normal
        const response = await this.pokemonService.getPokemonList(
          this.state.itemsPerPage, 
          offset
        );
        pokemonList = response.results;
        
        // Actualizar total de páginas basado en el conteo de la API
        this.state.totalPages = Math.ceil(response.count / this.state.itemsPerPage);
      }
      
      // Ordenar resultados según criterio seleccionado
      this.sortPokemonList(pokemonList);
      
      // Precarga de imágenes para mejorar experiencia
      this.pokemonService.preloadImages(pokemonList);
      
      // Actualizar la UI
      this.renderPokemonGrid(pokemonList);
      this.updatePaginationControls();
      this.updateURLState();
      
    } catch (error) {
      console.error('Error al cargar Pokémon:', error);
      this.showError('No se pudieron cargar los Pokémon. Intenta de nuevo más tarde.');
    } finally {
      this.showLoading(false);
    }
  }
  
  // Renderizar la cuadrícula de Pokémon
  renderPokemonGrid(pokemonList) {
    // Limpiar grid actual
    this.elements.pokemonGrid.innerHTML = '';
    
    // Si no hay resultados
    if (!pokemonList.length) {
      const noResults = document.createElement('div');
      noResults.className = 'no-results';
      noResults.innerHTML = `
        <div class="no-results-icon"></div>
        <h3>No se encontraron Pokémon</h3>
        <p>Intenta con otra búsqueda o navega por el catálogo completo.</p>
        <button class="reset-search-button">Ver todos los Pokémon</button>
      `;
      this.elements.pokemonGrid.appendChild(noResults);
      
      // Añadir evento para reset
      noResults.querySelector('.reset-search-button').addEventListener('click', () => {
        this.elements.searchInput.value = '';
        this.state.searchQuery = '';
        this.state.currentPage = 1;
        this.loadPokemonPage();
      });
      
      return;
    }
    
    // Actualizar clase para el modo de vista
    this.elements.pokemonGrid.classList.toggle('list-view', this.state.view === 'list');
    
    // Crear y añadir cada tarjeta de Pokémon
    pokemonList.forEach((pokemon, index) => {
      const card = document.createElement('pokemon-card');
      card.pokemon = pokemon;
      
      // Añadir delay para animación escalonada
      card.style.animationDelay = `${index * 50}ms`;
      card.classList.add('fade-in');
      
      this.elements.pokemonGrid.appendChild(card);
    });
  }
  
  // Actualizar controles de paginación
  updatePaginationControls() {
    // Actualizar texto de indicador
    this.elements.pageIndicator.textContent = `Página ${this.state.currentPage} de ${this.state.totalPages}`;
    
    // Habilitar/deshabilitar botones según corresponda
    this.elements.prevPageBtn.disabled = this.state.currentPage <= 1;
    this.elements.nextPageBtn.disabled = this.state.currentPage >= this.state.totalPages;
  }
  
  // Navegar a la página anterior/siguiente
  navigateToPage(direction) {
    const newPage = this.state.currentPage + direction;
    
    // Validar que esté dentro de los límites
    if (newPage >= 1 && newPage <= this.state.totalPages) {
      this.state.currentPage = newPage;
      this.loadPokemonPage();
      
      // Scroll al inicio para mejor experiencia
      window.scrollTo({
        top: this.elements.pokemonGrid.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  }
  
  // Manejar búsqueda
  handleSearch() {
    const query = this.elements.searchInput.value.trim();
    
    // Solo actualizar si la búsqueda ha cambiado
    if (query !== this.state.searchQuery) {
      this.state.searchQuery = query;
      this.state.currentPage = 1; // Resetear a primera página
      this.loadPokemonPage();
    }
  }
  
  // Ordenar lista de Pokémon según criterio
  sortPokemonList(pokemonList) {
    if (this.state.sortBy === 'name') {
      pokemonList.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Por defecto ordenar por ID
      pokemonList.sort((a, b) => a.id - b.id);
    }
  }
  
  // Cambiar vista entre cuadrícula y lista
  changeView(viewType) {
    if (this.state.view === viewType) return;
    
    this.state.view = viewType;
    
    // Actualizar botones activos
    this.elements.gridViewBtn.classList.toggle('active', viewType === 'grid');
    this.elements.listViewBtn.classList.toggle('active', viewType === 'list');
    
    // Actualizar clase del grid
    this.elements.pokemonGrid.classList.toggle('list-view', viewType === 'list');
    
    // Guardar preferencia en localStorage
    localStorage.setItem('pokemon-view-preference', viewType);
  }
  
  // Mostrar/ocultar estado de carga
  showLoading(isLoading) {
    this.state.isLoading = isLoading;
    
    if (isLoading) {
      const loader = document.createElement('div');
      loader.className = 'loading-message';
      loader.innerHTML = `
        <div class="pokeball-loader"></div>
        <p>Cargando Pokémon...</p>
      `;
      this.elements.pokemonGrid.innerHTML = '';
      this.elements.pokemonGrid.appendChild(loader);
    }
  }
  
  // Mostrar mensaje de error
  showError(message) {
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.innerHTML = `
      <div class="error-icon"></div>
      <p>${message}</p>
      <button class="retry-button">Intentar de nuevo</button>
    `;
    
    this.elements.pokemonGrid.innerHTML = '';
    this.elements.pokemonGrid.appendChild(errorElement);
    
    // Añadir evento para reintentar
    errorElement.querySelector('.retry-button').addEventListener('click', () => {
      this.loadPokemonPage();
    });
  }
  
  // Controlar visibilidad del botón de volver arriba
  handleScrollForBackToTop() {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        this.elements.backToTopBtn.classList.add('visible');
      } else {
        this.elements.backToTopBtn.classList.remove('visible');
      }
    });
  }
  
  // Scroll suave hacia arriba
  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
  
  // Actualizar URL con parámetros de estado
  updateURLState() {
    const params = new URLSearchParams();
    
    // Añadir parámetros relevantes
    if (this.state.currentPage > 1) {
      params.append('page', this.state.currentPage);
    }
    
    if (this.state.searchQuery) {
      params.append('search', this.state.searchQuery);
    }
    
    if (this.state.sortBy !== 'id') {
      params.append('sort', this.state.sortBy);
    }
    
    // Construir nueva URL
    const url = params.toString() 
      ? `${window.location.pathname}?${params.toString()}` 
      : window.location.pathname;
    
    // Actualizar historial del navegador
    window.history.pushState(this.state, '', url);
  }
  
  // Aplicar animaciones con retraso escalonado
  staggerAnimations() {
    const fadeElements = document.querySelectorAll('.fade-in');
    
    fadeElements.forEach((element, index) => {
      element.style.animationDelay = `${index * 100}ms`;
    });
  }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  const app = new PokemonApp();
});
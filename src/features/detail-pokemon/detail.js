import { PokemonService } from "../pokemones/services/pokemon.service.js";
import { MoveService,EvolutionService,LocationService,SpeciesService } from "./services/index.js";
import { UiHelper, StringUtil } from "./utils/index.js";

class PokemonDetailPage {
  constructor() {

    this.pokemonService = new PokemonService();
    this.speciesService = new SpeciesService();
    this.evolutionService = new EvolutionService();
    this.moveService = new MoveService();
    this.locationService = new LocationService();
    
   
    this.elements = {
      pokemonDetail: document.getElementById('pokemon-detail'),
      loadingContainer: document.getElementById('loading-container'),
      evolutionSection: document.getElementById('evolution-section'),
      evolutionChain: document.getElementById('evolution-chain'),
      movesSection: document.getElementById('moves-section'),
      movesList: document.getElementById('moves-list'),
      movesSearch: document.getElementById('moves-search'),
      movesSort: document.getElementById('moves-sort'),
      locationsSection: document.getElementById('locations-section'),
      locationsList: document.getElementById('locations-list'),
      backToTopBtn: document.getElementById('back-to-top')
    };
    

    this.state = {
      pokemon: null,
      species: null,
      description: '',
      evolution: null,
      moves: [],
      locations: []
    };
    

    const params = new URLSearchParams(window.location.search);
    this.pokemonId = params.get('id');
    
    if (!this.pokemonId) {
      UiHelper.showError(this.elements.loadingContainer, 'ID de Pokémon no especificado');
      return;
    }
    
    // Inicializar
    this.init();
  }
  

  async init() {
    try {
      // Configurar event listeners
      this.setupEventListeners();
      
      // Mostrar cargando
      UiHelper.showLoading(this.elements, true);
      
      // Cargar datos del Pokémon
      await this.loadPokemonData();
      
    } catch (error) {
      console.error('Error al inicializar la página:', error);
      UiHelper.showError(this.elements.loadingContainer, 'No se pudo cargar la información del Pokémon');
    }
  }
  
  // Configurar event listeners
  setupEventListeners() {
    // Búsqueda de movimientos
    if (this.elements.movesSearch) {
      this.elements.movesSearch.addEventListener('input', () => {
        this.filterMoves(this.elements.movesSearch.value);
      });
    }
    
    // Ordenamiento de movimientos
    if (this.elements.movesSort) {
      this.elements.movesSort.addEventListener('change', () => {
        this.state.moves = this.moveService.sortMoves(this.state.moves, this.elements.movesSort.value);
        this.renderMoves();
      });
    }
    
    // Botón de volver arriba
    UiHelper.setupBackToTopButton(this.elements.backToTopBtn);
  }

  async loadPokemonData() {
    try {
      // Cargar datos básicos
      const pokemon = await this.pokemonService.getPokemonDetail(this.pokemonId);
      this.state.pokemon = pokemon;
      
      // Actualizar el título de la página
      document.title = `${StringUtil.capitalizeFirstLetter(pokemon.name)} | Detalle del Pokémon`;
      
      // Cargar datos de especie
      if (pokemon.species && pokemon.species.url) {
        const speciesData = await this.speciesService.getSpeciesData(pokemon.species.url);
        this.state.species = speciesData.data;
        this.state.description = speciesData.description;
      }
      
      // Renderizar los detalles del Pokémon
      this.renderPokemonDetail();
      
      // Cargar evoluciones (requiere datos de especie)
      if (this.state.species && this.state.species.evolution_chain) {
        this.state.evolution = await this.evolutionService.getEvolutionChain(
          this.state.species.evolution_chain.url
        );
        this.renderEvolutionChain();
      } else {
        this.elements.evolutionSection.style.display = 'none';
      }
      
      // Cargar movimientos
      if (this.state.pokemon.moves) {
        this.state.moves = await this.moveService.getMovesDetails(this.state.pokemon.moves);
        this.renderMoves();
      } else {
        this.elements.movesSection.style.display = 'none';
      }
      
      // Cargar ubicaciones
      this.state.locations = await this.locationService.getPokemonLocations(this.pokemonId);
      if (this.state.locations.length > 0) {
        this.renderLocations();
      } else {
        this.elements.locationsSection.style.display = 'none';
      }
      
      // Ocultar cargando
      UiHelper.showLoading(this.elements, false);
      
    } catch (error) {
      console.error('Error al cargar datos del Pokémon:', error);
      UiHelper.showError(this.elements.loadingContainer, 'No se pudo cargar la información completa del Pokémon');
    }
  }
  

  renderPokemonDetail() {
    if (!this.state.pokemon) return;
    
    const pokemon = this.state.pokemon;
    const description = this.state.description || 'No hay descripción disponible para este Pokémon.';
    
    // Generar HTML para los tipos
    const typesHtml = pokemon.types.map(typeInfo => {
      const type = typeInfo.type.name;
      return `<span class="type-badge ${type}">${type}</span>`;
    }).join('');
    
    // Generar HTML para las habilidades
    const abilitiesHtml = pokemon.abilities.map(abilityInfo => {
      const abilityName = abilityInfo.ability.name.replace(/-/g, ' ');
      const isHidden = abilityInfo.is_hidden ? ' (Oculta)' : '';
      return `<span class="ability-badge">${abilityName}${isHidden}</span>`;
    }).join('');
    
    // Generar HTML para las estadísticas
    const statsHtml = pokemon.stats.map(statInfo => {
      const statName = StringUtil.getStatDisplayName(statInfo.stat.name);
      const statValue = statInfo.base_stat;
      const percentage = Math.min(100, (statValue / 255) * 100);
      
      return `
        <div class="stat-bar">
          <div class="stat-header">
            <span class="stat-name">${statName}</span>
            <span class="stat-value">${statValue}</span>
          </div>
          <div class="stat-progress">
            <div class="stat-fill" style="width: 0%"></div>
          </div>
        </div>
      `;
    }).join('');
    
    // Contenido HTML completo
    const html = `
      <div class="pokemon-header">
        <img src="${pokemon.imageUrl}" alt="${pokemon.name}" class="pokemon-image">
        
        <div class="pokemon-info">
          <div class="pokemon-name-container">
            <h1 class="pokemon-name">${StringUtil.capitalizeFirstLetter(pokemon.name)}</h1>
            <span class="pokemon-id">#${pokemon.id.toString().padStart(3, '0')}</span>
          </div>
          
          <div class="pokemon-types">
            ${typesHtml}
          </div>
          
          <p class="pokemon-description">
            ${description}
          </p>
        </div>
      </div>
      
      <div class="pokemon-data">
        <div class="data-column">
          <div class="data-group">
            <h3 class="data-title">Datos básicos</h3>
            
            <div class="data-row">
              <span class="data-label">Altura</span>
              <span class="data-value">${(pokemon.height / 10).toFixed(1)} m</span>
            </div>
            
            <div class="data-row">
              <span class="data-label">Peso</span>
              <span class="data-value">${(pokemon.weight / 10).toFixed(1)} kg</span>
            </div>
            
            <div class="data-row">
              <span class="data-label">Experiencia base</span>
              <span class="data-value">${pokemon.base_experience || '-'}</span>
            </div>
          </div>
          
          <div class="data-group">
            <h3 class="data-title">Habilidades</h3>
            <div>
              ${abilitiesHtml}
            </div>
          </div>
        </div>
        
        <div class="data-column">
          <div class="data-group">
            <h3 class="data-title">Estadísticas</h3>
            <div class="stats-container">
              ${statsHtml}
            </div>
          </div>
        </div>
      </div>
    `;
    

    this.elements.pokemonDetail.innerHTML = html;
    

    setTimeout(() => {
      const statBars = document.querySelectorAll('.stat-fill');
      statBars.forEach((bar, index) => {
        const statValue = pokemon.stats[index].base_stat;
        const percentage = Math.min(100, (statValue / 255) * 100);
        bar.style.width = `${percentage}%`;
      });
    }, 100);
  }
  

  renderEvolutionChain() {
    if (!this.state.evolution || this.state.evolution.length <= 1) {
      this.elements.evolutionSection.style.display = 'none';
      return;
    }
    
    let html = '';
    
    this.state.evolution.forEach((evolution, index) => {
      if (index > 0) {
        html += `
          <div class="evolution-arrow">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
            ${evolution.triggerDetail ? `<div class="evolution-trigger">${evolution.triggerDetail}</div>` : ''}
          </div>
        `;
      }

      const isCurrentPokemon = evolution.id.toString() === this.pokemonId.toString();
      html += `
        <a href="./index.html?id=${evolution.id}" class="evolution-item ${isCurrentPokemon ? 'current-evolution' : ''}">
          <img src="${evolution.imageUrl}" alt="${evolution.name}" class="evolution-image">
          <span class="evolution-name">${StringUtil.capitalizeFirstLetter(evolution.name)}</span>
        </a>
      `;
    });
    
    this.elements.evolutionChain.innerHTML = html;
  }

  renderMoves() {
    if (!this.state.moves || this.state.moves.length === 0) {
      this.elements.movesSection.style.display = 'none';
      return;
    }
    
    let html = '';
    
    this.state.moves.forEach(move => {
      html += `
        <div class="move-card">
          <div class="move-name">${move.name.replace(/-/g, ' ')}</div>
          <span class="move-type ${move.type}">${move.type}</span>
          
          <div class="move-stats">
            <div class="move-stat">
              <span class="stat-label">Poder</span>
              <span class="stat-number">${move.power}</span>
            </div>
            
            <div class="move-stat">
              <span class="stat-label">Precisión</span>
              <span class="stat-number">${move.accuracy}</span>
            </div>
            
            <div class="move-stat">
              <span class="stat-label">PP</span>
              <span class="stat-number">${move.pp}</span>
            </div>
          </div>
        </div>
      `;
    });
    
    this.elements.movesList.innerHTML = html;
  }
  

  renderLocations() {
    if (!this.state.locations || this.state.locations.length === 0) {
      this.elements.locationsSection.style.display = 'none';
      return;
    }
    
    let html = '';
    
    this.state.locations.forEach(location => {
      const gamesStr = location.games.map(game => StringUtil.capitalizeFirstLetter(game)).join(', ');
      
      html += `
        <div class="location-card">
          <div class="location-name">${StringUtil.capitalizeFirstLetter(location.name)}</div>
          <div class="location-games">Versiones: ${gamesStr}</div>
        </div>
      `;
    });
    
    this.elements.locationsList.innerHTML = html;
  }

  filterMoves(searchTerm) {
    if (!this.state.moves) return;
    
    searchTerm = searchTerm.toLowerCase().trim();
    
    const moveCards = document.querySelectorAll('.move-card');
    moveCards.forEach(card => {
      const moveName = card.querySelector('.move-name').textContent.toLowerCase();
      
      if (moveName.includes(searchTerm)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const detailPage = new PokemonDetailPage();
});
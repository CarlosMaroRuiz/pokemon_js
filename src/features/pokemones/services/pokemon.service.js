export class PokemonService {
  constructor() {
    this.baseUrl = 'https://pokeapi.co/api/v2';
    this.imageBaseUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';
    this.cache = {}; // Cache para almacenar resultados
  }

  async getPokemonList(limit = 20, offset = 0) {
    try {
      const response = await fetch(`${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`);
      const data = await response.json();
      
   
      const enrichedResults = data.results.map(pokemon => {
   
        const urlParts = pokemon.url.split('/');
        const id = parseInt(urlParts[urlParts.length - 2], 10);
        
        return {
          ...pokemon,
          id,
          imageUrl: `${this.imageBaseUrl}${id}.png`
        };
      });
      
      return {
        ...data,
        results: enrichedResults
      };
    } catch (error) {
      console.error('Error al obtener lista de Pokémon:', error);
    
      return { results: [], count: 0 };
    }
  }
  

  async getPokemonDetail(idOrName) {
    try {
      const response = await fetch(`${this.baseUrl}/pokemon/${idOrName}`);
      const data = await response.json();
      

      return {
        ...data,
        imageUrl: `${this.imageBaseUrl}${data.id}.png`
      };
    } catch (error) {
      console.error('Error al obtener detalles del Pokémon:', error);
      throw error;
    }
  }
  

  async searchPokemon(query) {
    if (!query) return [];
    
    try {
      // Obtener una lista grande para búsqueda
      const allPokemon = await this.getPokemonList(100, 0);
      
      // Filtrar localmente
      return allPokemon.results.filter(pokemon => 
        pokemon.name.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      console.error('Error al buscar Pokémon:', error);
      return [];
    }
  }
  
  /**
   * Precarga imágenes
   */
  preloadImages(pokemonList) {
    if (!pokemonList || !pokemonList.length) return;
    

    pokemonList.forEach(pokemon => {
      if (pokemon.id) {
        const img = new Image();
        img.src = `${this.imageBaseUrl}${pokemon.id}.png`;
      }
    });
  }
}
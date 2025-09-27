export class LocationService {
  async getPokemonLocations(pokemonId) {
    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}/encounters`);
      const data = await response.json();
      
      if (!data || data.length === 0) {
        return [];
      }
      
   
      return data.map(location => {
        return {
          name: location.location_area.name.replace(/-/g, ' '),
          url: location.location_area.url,
          games: location.version_details.map(version => version.version.name)
        };
      });
    } catch (error) {
      console.error('Error al cargar ubicaciones:', error);
      return [];
    }
  }
}
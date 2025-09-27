import { UrlUtil } from '../utils/formatters.js';

export class EvolutionService {
  async getEvolutionChain(url) {
    if (!url) return null;
    
    const response = await fetch(url);
    const data = await response.json();
    
    return this.processEvolutionChain(data.chain);
  }
  
  processEvolutionChain(evolution, evolutions = []) {
    const speciesId = UrlUtil.getIdFromUrl(evolution.species.url);
    const evolutionDetails = evolution.evolution_details[0] || {};
    
    evolutions.push({
      id: speciesId,
      name: evolution.species.name,
      imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`,
      triggerType: evolutionDetails.trigger?.name || null,
      triggerDetail: this.getEvolutionTriggerDetail(evolutionDetails)
    });
 
    if (evolution.evolves_to && evolution.evolves_to.length > 0) {
      for (const nextEvolution of evolution.evolves_to) {
        this.processEvolutionChain(nextEvolution, evolutions);
      }
    }
    
    return evolutions;
  }
  
  getEvolutionTriggerDetail(details) {
    if (!details || !details.trigger) return null;
    
    switch (details.trigger.name) {
      case 'level-up':
        if (details.min_level) return `Nivel ${details.min_level}`;
        if (details.min_happiness) return `Felicidad ${details.min_happiness}+`;
        if (details.time_of_day) return `Nivel + ${details.time_of_day}`;
        return 'Subir de nivel';
        
      case 'use-item':
        if (details.item) return `Usar ${details.item.name}`;
        return 'Usar objeto';
        
      case 'trade':
        return 'Intercambio';
        
      default:
        return null;
    }
  }
}
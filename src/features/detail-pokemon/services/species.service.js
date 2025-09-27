export class SpeciesService {
  async getSpeciesData(url) {
    const response = await fetch(url);
    const data = await response.json();
  
    let description = '';
    if (data.flavor_text_entries) {
      const spanishEntry = data.flavor_text_entries.find(entry => entry.language.name === 'es');
      const englishEntry = data.flavor_text_entries.find(entry => entry.language.name === 'en');
      
      if (spanishEntry) {
        description = spanishEntry.flavor_text;
      } else if (englishEntry) {
        description = englishEntry.flavor_text;
      }
      
     
      description = description.replace(/\\f|\\n|\\r/g, ' ');
    }
    
    return {
      data,
      description
    };
  }
}
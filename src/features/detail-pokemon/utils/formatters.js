export class StringUtil {
  static capitalizeFirstLetter(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  
  static getStatDisplayName(statName) {
    const statNames = {
      'hp': 'HP',
      'attack': 'Ataque',
      'defense': 'Defensa',
      'special-attack': 'Atq. Especial',
      'special-defense': 'Def. Especial',
      'speed': 'Velocidad'
    };
    
    return statNames[statName] || statName;
  }
}

export class UrlUtil {
  static getIdFromUrl(url) {
    if (!url) return '1';
    const match = url.match(/\/(\d+)\/$/);
    return match ? match[1] : '1';
  }
}
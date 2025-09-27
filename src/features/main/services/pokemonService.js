let recentPokemon = [];
const maxRecentToTrack = 10;

export function getRandomPokemonId() {
  let randomId;
  let attempts = 0;

  do {
    randomId = Math.floor(Math.random() * 649) + 1;
    attempts++;
  } while (recentPokemon.includes(randomId) && attempts < 20);

  recentPokemon.push(randomId);
  if (recentPokemon.length > maxRecentToTrack) {
    recentPokemon.shift();
  }

  return randomId;
}

export function getPokemonImageUrl(id) {
  const baseUrl = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/";
  return `${baseUrl}${id}.png`;
}

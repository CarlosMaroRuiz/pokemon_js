import { getRandomPokemonId, getPokemonImageUrl } from "./pokemonService.js";

let preloadedImages = [];
const numberOfPokemonToPreload = 5;

export function preloadRandomPokemon() {
  for (let i = 0; i < numberOfPokemonToPreload; i++) {
    const id = getRandomPokemonId();
    const url = getPokemonImageUrl(id);

    const img = new Image();
    img.src = url;

    preloadedImages.push({ id, url, image: img });
  }
}

export function getNextPreloadedPokemon() {
  if (preloadedImages.length === 0) return null;
  return preloadedImages.shift();
}

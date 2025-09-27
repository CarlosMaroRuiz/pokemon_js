import { preloadRandomPokemon, getNextPreloadedPokemon } from "../services/preloadService.js";
import { getRandomPokemonId, getPokemonImageUrl } from "../services/pokemonService.js";

export function changePokemonRandom() {
  const pokemonCard = document.getElementById("pokemon");

  if (!pokemonCard) {
    console.error("Elemento con ID 'pokemon' no encontrado");
    return;
  }

  const preloadedPokemon = getNextPreloadedPokemon();
  if (preloadedPokemon) {
    pokemonCard.setAttribute("image", preloadedPokemon.url);
    preloadRandomPokemon();
  } else {
    const id = getRandomPokemonId();
    const url = getPokemonImageUrl(id);
    pokemonCard.setAttribute("image", url);
    preloadRandomPokemon();
  }
}

import { preloadRandomPokemon } from "./features/main/services/preloadService.js";
import { changePokemonRandom } from "./features/main/iu/pokemonChanger.js";
//aunque no se use directamente, es necesario para registrar el componente
import { PokemonCard } from "./common/iu/components/pokemon_card.js";

document.addEventListener("DOMContentLoaded", () => {
  preloadRandomPokemon();
  changePokemonRandom();

  setInterval(() => {
    changePokemonRandom();
  }, 5000);
});

import "./PokeCard.css";
import type { Pokemon } from "../types/pokemon";
import { capitalize } from "../utils/format";

type Props = {
  pokemon: Pokemon;
  onPress: (pokemon: Pokemon) => void;
};

export default function PokemonCard({ pokemon, onPress }: Props) {
  const pokemonTypes = pokemon.types.map((item) => item.type.name);
  const imageUrl =
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.front_default;

  return (
    <button
      type="button"
      className="card pokemon-card-button"
      onClick={() => onPress(pokemon)}
    >
      <div className="card-number">#{String(pokemon.id).padStart(3, "0")}</div>

      {imageUrl && <img src={imageUrl} alt={pokemon.name} className="card-img" />}

      <h2 className="card-name">{capitalize(pokemon.name)}</h2>

      <div className="types">
        {pokemonTypes.map((pokemonType) => (
          <span key={pokemonType} className={`type-badge type-${pokemonType}`}>
            {capitalize(pokemonType)}
          </span>
        ))}
      </div>
    </button>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPokemonByNameOrId, getPokemonSpecies } from "../services/api";
import type { Pokemon } from "../types/pokemon";
import { capitalize } from "../utils/format";
import "../components/Pokedex.css";

const STAT_COLORS: Record<string, string> = {
  hp: "#ff6b6b",
  attack: "#ffa502",
  defense: "#74b9ff",
  "special-attack": "#a29bfe",
  "special-defense": "#55efc4",
  speed: "#fd79a8",
};

function statLabel(value: string): string {
  return value
    .replace("special-attack", "Sp. Atk")
    .replace("special-defense", "Sp. Def");
}

export default function PokemonDetailScreen() {
  const { id } = useParams();
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    void loadPokemon(id);
  }, [id]);

  async function loadPokemon(pokemonId: string) {
    setIsLoading(true);
    setError("");

    try {
      const fetchedPokemon = await getPokemonByNameOrId(pokemonId);
      setPokemon(fetchedPokemon);

      try {
        const species = await getPokemonSpecies(fetchedPokemon.id);
        const flavor = species.flavor_text_entries.find(
          (entry) => entry.language.name === "pt" || entry.language.name === "en"
        );
        setDescription(flavor?.flavor_text.replace(/\f/g, " ") ?? "");
      } catch {
        setDescription("");
      }
    } catch {
      setError("Nao foi possivel carregar os detalhes do Pokemon.");
      setPokemon(null);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="app-shell detail-page">
        <div className="detail-loading">
          <div className="pokeball-loader" />
          <p className="loading-text">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="app-shell detail-page">
        <div className="error-state">
          <p className="error-text">{error || "Pokemon nao encontrado."}</p>
          <Link to="/" className="back-btn">
            Voltar para Pokedex
          </Link>
        </div>
      </div>
    );
  }

  const pokemonTypes = pokemon.types.map((item) => item.type.name);
  const dominantType = pokemonTypes[0] ?? "grass";
  const heroStyle = {
    background: `linear-gradient(180deg, var(--type-${dominantType})33 0%, transparent 100%)`,
  };
  const headerStyle = {
    background: `linear-gradient(135deg, var(--type-${dominantType})99, var(--type-${dominantType})44)`,
  };
  const artwork =
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.front_default;

  return (
    <div className="app-shell detail-page">
      <div className="detail-screen">
        <header className="detail-header" style={headerStyle}>
          <Link to="/" className="back-btn">
            ← Voltar
          </Link>
          <span className="detail-number">#{String(pokemon.id).padStart(3, "0")}</span>
        </header>

        <section className="detail-hero" style={heroStyle}>
          {artwork && <img src={artwork} alt={pokemon.name} className="detail-img" />}
          <h1 className="detail-name">{capitalize(pokemon.name)}</h1>
          <div className="detail-types">
            {pokemonTypes.map((pokemonType) => (
              <span key={pokemonType} className={`detail-type-badge type-${pokemonType}`}>
                {capitalize(pokemonType)}
              </span>
            ))}
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Altura</p>
            <p className="stat-value">{(pokemon.height / 10).toFixed(1)}m</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Peso</p>
            <p className="stat-value">{(pokemon.weight / 10).toFixed(1)}kg</p>
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Estatisticas Base</h2>
          <div className="base-stats">
            {pokemon.stats.map((item) => {
              const width = Math.min(100, (item.base_stat / 255) * 100);
              const color = STAT_COLORS[item.stat.name] ?? "#74b9ff";

              return (
                <div key={item.stat.name} className="stat-row">
                  <span className="stat-name">{statLabel(item.stat.name)}</span>
                  <span className="stat-num">{item.base_stat}</span>
                  <div className="stat-bar-bg">
                    <div
                      className="stat-bar"
                      style={{ width: `${width}%`, background: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {description && (
          <section className="section">
            <h2 className="section-title">Descricao</h2>
            <p className="description-box">{description}</p>
          </section>
        )}
      </div>
    </div>
  );
}

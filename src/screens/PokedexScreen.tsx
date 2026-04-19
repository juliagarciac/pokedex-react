import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PokemonCard from "../components/PokemonCard";
import { getPokemonByNameOrId, getPokemons, PAGE_LIMIT } from "../services/api";
import type { Pokemon } from "../types/pokemon";
import "../components/Pokedex.css";

export default function PokedexScreen() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void loadInitialPokemons();
  }, []);

  async function loadInitialPokemons() {
    setIsLoading(true);
    setError("");

    try {
      const list = await getPokemons(0, PAGE_LIMIT);
      const details = await Promise.all(
        list.results.map((item) => getPokemonByNameOrId(item.name))
      );

      setPokemons(details);
      setOffset(PAGE_LIMIT);
      setHasMore(Boolean(list.next));
    } catch {
      setError("Falha ao carregar Pokemons. Verifique sua conexao.");
      setPokemons([]);
    } finally {
      setIsLoading(false);
    }
  }

  const loadMorePokemons = useCallback(async () => {
    if (isLoadingMore || isLoading || !hasMore || search.trim()) {
      return;
    }

    setIsLoadingMore(true);

    try {
      const list = await getPokemons(offset, PAGE_LIMIT);
      const details = await Promise.all(
        list.results.map((item) => getPokemonByNameOrId(item.name))
      );

      setPokemons((current) => [...current, ...details]);
      setOffset((current) => current + PAGE_LIMIT);
      setHasMore(Boolean(list.next));
    } catch {
      // Mantem a lista atual e evita quebrar a UX em caso de erro pontual no scroll.
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoading, isLoadingMore, offset, search]);

  useEffect(() => {
    const trigger = loadMoreTriggerRef.current;
    if (!trigger) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          void loadMorePokemons();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(trigger);

    return () => observer.disconnect();
  }, [loadMorePokemons]);

  const filteredPokemons = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return pokemons;

    return pokemons.filter(
      (pokemon) =>
        pokemon.name.includes(query) || String(pokemon.id).includes(query)
    );
  }, [pokemons, search]);

  const emptyMessage = search.trim()
    ? `Nenhum Pokemon encontrado para "${search.trim()}".`
    : "Nenhum Pokemon para exibir no momento.";

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-top">
          <div className="logo-wrap">
            <span className="pokeball-mini">○</span>
            <span className="logo-text">Pokedex</span>
          </div>
          {!isLoading && !error && (
            <span className="count-badge">{pokemons.length} Pokemons</span>
          )}
        </div>

        <input
          className="search-bar"
          type="text"
          placeholder="Buscar Pokemon por nome ou numero..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </header>

      <main className="screen">
        {isLoading && (
          <div className="loading-state">
            <div className="pokeball-loader" />
            <p className="loading-text">Carregando Pokemons...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="error-state">
            <p className="error-icon">⚠</p>
            <p className="error-text">{error}</p>
            <button type="button" className="back-btn" onClick={loadInitialPokemons}>
              Tentar novamente
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            <div className="grid">
              {filteredPokemons.length > 0 ? (
                filteredPokemons.map((pokemon) => (
                  <PokemonCard
                    key={pokemon.id}
                    pokemon={pokemon}
                    onPress={(selected) => navigate(`/pokemon/${selected.id}`)}
                  />
                ))
              ) : (
                <div className="empty-state">{emptyMessage}</div>
              )}
            </div>

            {!search.trim() && hasMore && (
              <div ref={loadMoreTriggerRef} className="list-footer" />
            )}

            {isLoadingMore && (
              <div className="footer-loader">
                <div className="pokeball-loader pokeball-loader-small" />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

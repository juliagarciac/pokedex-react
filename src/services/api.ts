import type {
  Pokemon,
  PokemonListResponse,
  PokemonSpecies,
} from "../types/pokemon";

const BASE_URL = "https://pokeapi.co/api/v2";
export const PAGE_LIMIT = 30;

export async function getPokemons(
  offset = 0,
  limit = PAGE_LIMIT
): Promise<PokemonListResponse> {
  try {
    const response = await fetch(
      `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
      throw new Error("Falha ao buscar lista de Pokemons.");
    }

    return (await response.json()) as PokemonListResponse;
  } catch (error) {
    console.error("Erro em getPokemons:", error);
    throw error;
  }
}

export async function getPokemonByNameOrId(
  nameOrId: string | number
): Promise<Pokemon> {
  try {
    const response = await fetch(`${BASE_URL}/pokemon/${nameOrId}`);

    if (!response.ok) {
      throw new Error("Pokemon nao encontrado.");
    }

    return (await response.json()) as Pokemon;
  } catch (error) {
    console.error("Erro em getPokemonByNameOrId:", error);
    throw error;
  }
}

export async function getPokemonSpecies(id: number): Promise<PokemonSpecies> {
  try {
    const response = await fetch(`${BASE_URL}/pokemon-species/${id}`);

    if (!response.ok) {
      throw new Error("Falha ao buscar especie do Pokemon.");
    }

    return (await response.json()) as PokemonSpecies;
  } catch (error) {
    console.error("Erro em getPokemonSpecies:", error);
    throw error;
  }
}

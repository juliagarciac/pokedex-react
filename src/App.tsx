import { BrowserRouter, Route, Routes } from "react-router-dom";
import PokedexScreen from "./screens/PokedexScreen";
import PokemonDetailScreen from "./screens/PokemonDetailScreen";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PokedexScreen />} />
        <Route path="/pokemon/:id" element={<PokemonDetailScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
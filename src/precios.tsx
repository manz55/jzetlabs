import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import PaginaPrecios from "./components/precios/PaginaPrecios";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PaginaPrecios />
  </StrictMode>,
);

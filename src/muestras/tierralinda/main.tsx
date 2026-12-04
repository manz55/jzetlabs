import "../../index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import MuestraTierraLinda from "./MuestraTierraLinda";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MuestraTierraLinda />
  </StrictMode>,
);

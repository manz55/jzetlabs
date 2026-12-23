import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import "./asistente.css";
import Asistente from "./Asistente";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Asistente />
  </StrictMode>,
);

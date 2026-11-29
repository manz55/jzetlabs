import { Car, FerrisWheel, Plane, Utensils } from "lucide-react";
import { type CategoriaAliado } from "./datos";

export const ICONO_ALIADO: Record<CategoriaAliado, typeof Utensils> = {
  Restaurantes: Utensils,
  "Aerolíneas regionales": Plane,
  "Renta de autos": Car,
  "Parques recreativos": FerrisWheel,
};

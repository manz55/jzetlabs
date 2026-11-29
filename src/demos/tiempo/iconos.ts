import { Car, Coffee, FerrisWheel, Plane, Utensils } from "lucide-react";
import { type CategoriaAliado } from "./datos";

export const ICONO_ALIADO: Record<CategoriaAliado, typeof Utensils> = {
  "Restaurantes y Gastronomía": Utensils,
  "Cafés, Heladerías y Bebidas": Coffee,
  "Aerolíneas Regionales": Plane,
  "Renta de Autos y Traslados": Car,
  "Parques y Experiencias": FerrisWheel,
};

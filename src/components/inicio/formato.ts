export const quetzales = (monto: number, decimales = 0) =>
  `Q${monto.toLocaleString("en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales })}`;

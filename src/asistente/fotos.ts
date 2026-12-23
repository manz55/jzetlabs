function abrirBase() {
  return new Promise<IDBDatabase>((listo, fallo) => {
    const peticion = indexedDB.open("asistente", 1);
    peticion.onupgradeneeded = () => peticion.result.createObjectStore("fotos");
    peticion.onsuccess = () => listo(peticion.result);
    peticion.onerror = () => fallo(peticion.error);
  });
}

async function enFotos<T>(modo: IDBTransactionMode, operar: (almacen: IDBObjectStore) => IDBRequest<T>) {
  const base = await abrirBase();
  return new Promise<T>((listo, fallo) => {
    const transaccion = base.transaction("fotos", modo);
    const peticion = operar(transaccion.objectStore("fotos"));
    transaccion.oncomplete = () => listo(peticion.result);
    transaccion.onerror = () => fallo(transaccion.error);
  });
}

export const guardarFoto = (id: string, datos: string) => enFotos("readwrite", (a) => a.put(datos, id));
export const leerFoto = (id: string) => enFotos<string | undefined>("readonly", (a) => a.get(id));
export const borrarFoto = (id: string) => enFotos("readwrite", (a) => a.delete(id));

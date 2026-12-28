// API'den gelen değerleri forma yazmadan önce normalleştirir.
// Ant Design "" değerini dolu sayar ve placeholder'ı gizler; boş metin ve "seçim yok" anlamındaki 0 id null olarak yazılır.

export const toNullable = (value) => (value === "" || value === undefined ? null : value);

export const toNullableId = (value) => (value === 0 || value === "" || value === undefined ? null : value);

// Çoklu seçim alanları form içinde her zaman dizidir; API'den null gelen liste boş dizi olarak yazılır
export const toArray = (value) => (Array.isArray(value) ? value : []);

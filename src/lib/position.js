/** Position de l'appareil, lue une seule fois. Échoue si elle est refusée, introuvable, ou hors https. */
export const locate = () => new Promise((resolve, reject) => {
  if (!navigator.geolocation) return reject(new Error('unsupported'));
  navigator.geolocation.getCurrentPosition(({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy }), reject, { enableHighAccuracy: true, timeout: 12_000, maximumAge: 15_000 });
});

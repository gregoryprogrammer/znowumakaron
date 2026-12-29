// Powtarzalna faktura papieru bez pobierania dodatkowej grafiki.
const tile = document.createElement('canvas');
tile.width = tile.height = 180;
const context = tile.getContext('2d');

if (context) {
  const grain = context.createImageData(tile.width, tile.height);
  for (let alpha = 3; alpha < grain.data.length; alpha += 4) {
    grain.data[alpha] = Math.random() ** 3 * 10;
  }
  context.putImageData(grain, 0, 0);
  document.body.style.backgroundImage = `url(${tile.toDataURL()})`;
}

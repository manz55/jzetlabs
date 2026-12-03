const t = new URLSearchParams(location.search).get('tipo')
const destino = t === 'restaurante' ? '/demos/restaurante/' : t === 'tiempo' ? '/demos/tiempo-compartido/' : '/demos/ropa/'
location.replace(destino)

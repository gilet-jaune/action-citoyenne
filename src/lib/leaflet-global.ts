// Le plugin de regroupement (leaflet.markercluster 1.x) cherche un `L` global.
// Ce module le définit avant l'évaluation du plugin (les imports ES s'exécutent dans l'ordre).
import L from 'leaflet';

(window as unknown as { L: typeof L }).L = L;

export default L;

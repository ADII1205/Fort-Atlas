export const maps = 'https://whc.unesco.org/en/list/1739/maps/';
export const listing = 'https://whc.unesco.org/en/list/1739/';
export const evaluation = 'https://whc.unesco.org/document/222061';
const forms = {
  ridge: 'Sahyadri hill fort', coast: 'Konkan maritime fort',
};
const rows = [
// id, name, Marathi display name, landform, latitude DMS, longitude DMS, property hectares, observation
[1, 'Salher Fort', 'साल्हेर', 'ridge', [20,43,21], [73,56,33], 335.96, 'The northernmost Maharashtra entry in the series. Find it where the plotted hill forts begin to spread away from the coast.'],
[2, 'Shivneri Fort', 'शिवनेरी', 'ridge', [19,11,48], [73,51,30], 78.97, 'Known as the birthplace of Chhatrapati Shivaji Maharaj. The ICOMOS evaluation notes a triangular form with ridges and bastions.'],
[3, 'Lohagad', 'लोहगड', 'ridge', [18,42,36], [73,28,36], 26.60, 'At nearly the same latitude as Khanderi, but inland. Compare the two to see how differently the series meets the coast and the Ghats.'],
[4, 'Khanderi Fort', 'खांदेरी', 'coast', [18,42,14], [72,48,48], 6.65, 'The westernmost plotted component. Its offshore location contrasts with the inland hill forts at similar latitudes.'],
[5, 'Raigad', 'रायगड', 'ridge', [18,14,10], [73,26,40], 340.77, 'The largest inscribed property area of the eleven Maharashtra entries. The World Heritage gallery shows fortification walls meeting the escarpments of Rayri hill.'],
[6, 'Rajgad', 'राजगड', 'ridge', [18,14,46], [73,40,57], 269.26, 'Almost due east of Raigad in this atlas. The World Heritage gallery highlights the double fortification walls of Suvela Maachi.'],
[7, 'Pratapgad', 'प्रतापगड', 'ridge', [17,56,9], [73,34,43], 79.30, 'An inland entry in the southern half of the plotted hill-fort group. Compare its setting with nearby coastal Suvarnadurg.'],
[8, 'Suvarnadurg', 'सुवर्णदुर्ग', 'coast', [17,48,59], [73,5,4], 5.23, 'An island fort and the smallest inscribed property area in the Maharashtra group. The reported area excludes the buffer zone.'],
[9, 'Panhala Fort', 'पन्हाळा', 'ridge', [16,48,40], [74,6,29], 181.02, 'The easternmost of the Maharashtra entries. UNESCO’s gallery features the inner court of Teen Darwaza.'],
[10, 'Vijaydurg', 'विजयदुर्ग', 'coast', [16,33,39], [73,20,0], 9.27, 'The World Heritage gallery highlights Vijaydurg’s bastions and ramparts, a contrast with the cliff-edged inland sites.'],
[11, 'Sindhudurg', 'सिंधुदुर्ग', 'coast', [16,2,33], [73,27,35], 19.11, 'The southernmost Maharashtra entry. UNESCO’s gallery credits the Maratha king with envisioning and building the fort.'],
];
export const gallery = 'https://whc.unesco.org/en/list/1739/gallery/';
export function fromDms([d,m,s]) {
  if(![d,m,s].every(Number.isFinite)||m<0||m>=60||s<0||s>=60) throw new RangeError('Invalid degrees, minutes or seconds.');
  const magnitude=Math.abs(d)+m/60+s/3600;
  return d<0||Object.is(d,-0)?-magnitude:magnitude;
}
export const forts = rows.map(([id,name,marathi,terrain,lat,lng,area,story]) => Object.freeze({
  id:String(id).padStart(2,'0'), name, marathi, terrain, type:forms[terrain], lat:fromDms(lat), lng:fromDms(lng), area, story,
}));
export function searchForts(query = '', terrain = 'all') {
  const terms=query.trim().normalize('NFC').toLowerCase().split(/\s+/);
  return forts.filter(f=>{
    if(terrain!=='all' && terrain!==f.terrain) return false;
    const text=[f.name,f.marathi,f.type].join(' ').normalize('NFC').toLowerCase();
    return terms.every(term=>text.includes(term));
  });
}
export const bounds = Object.freeze({w:72.35,e:74.55,n:21.25,s:15.55});
export function project(lng,lat,width=500,height=590) {
  return [width*(lng-bounds.w)/(bounds.e-bounds.w),height*(bounds.n-lat)/(bounds.n-bounds.s)];
}
export function collection(entries = forts) {
  return {type:'FeatureCollection',features:entries.map(f=>({type:'Feature',
    id:`1739-0${f.id}`, geometry:{type:'Point',coordinates:[f.lng,f.lat]},
    properties:{name:f.name, name_mr:f.marathi, terrain:f.type, property_ha:f.area, source:maps}
  }))};
}
export function distanceKm(a,b) {
  const rad=Math.PI/180, dLat=(b.lat-a.lat)*rad, dLng=(b.lng-a.lng)*rad;
  const h=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLng/2)**2;
  return 6371.0088*2*Math.asin(Math.sqrt(Math.min(1, h)));
}

export function selectionFromHash(hash) {
  const params=new URLSearchParams(hash.replace(/^#/,''));
  const find=key=>forts.find(f=>f.id===params.get(key));
  return {selected:find('fort') || forts[4],pinned:find('pin') || null};
}
export function selectionHash(selected,pinned) {
  const params=new URLSearchParams({fort:selected.id});
  if(pinned) params.set('pin',pinned.id);
  return '#'+params;
}

export function byDistance(entries,pin) {
 return [...entries].sort((a,b)=>distanceKm(a,pin)-distanceKm(b,pin) || a.id.localeCompare(b.id));
}

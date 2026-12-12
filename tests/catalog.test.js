import test from 'node:test';
import assert from 'node:assert/strict';
import {byDistance,selectionHash,selectionFromHash,forts, fromDms, project, searchForts, collection, distanceKm, maps} from '../src/catalog.js';
test('the Maharashtra subset has eleven distinct verified components',()=>{
 assert.equal(forts.length,11);
 assert.equal(new Set(forts.map(f=>f.id)).size,11);
 assert.equal(searchForts('','ridge').length,7);
 assert.equal(searchForts('','coast').length,4);
 assert.ok(forts.every(f=>f.area>0&&f.lat>16&&f.lat<21&&f.lng>72&&f.lng<75));
});
test('English and Marathi names search, and terrain combines with search',()=>{
 assert.equal(searchForts('  RAIGAD ')[0].id,'05');
 assert.equal(searchForts('लोहगड')[0].id,'03');
 assert.equal(searchForts('Raigad','coast').length,0);
 assert.equal(searchForts('not a fort').length,0);
});
test('DMS conversion and relative marker directions agree with the catalog',()=>{
 assert.equal(fromDms([19,30,0]),19.5);
 const [x1,y1]=project(73,19),[x2,y2]=project(74,18);
 assert.ok(x2>x1&&y2>y1);
 assert.ok(forts.map(f=>project(f.lng,f.lat)).every(([x,y])=>x>0&&x<500&&y>0&&y<590));
});
test('export uses GeoJSON longitude-latitude and preserves metadata',()=>{
 const a=collection();
 assert.equal(a.type,'FeatureCollection');
 assert.equal(a.features.length,11);
 const f=a.features.find(d=>d.id==='1739-005');
 assert.deepEqual(f.geometry,{type:'Point',coordinates:[fromDms([73,26,40]),fromDms([18,14,10])]});
 assert.equal(f.properties.property_ha,340.77);
 assert.equal(f.properties.source,maps);
});
test('straight-line comparison uses kilometers and is symmetric',()=>{
 const [a,b]=forts;
 assert.equal(distanceKm(a,a),0);
 assert.equal(distanceKm(a,b),distanceKm(b,a));
 assert.ok(Math.abs(distanceKm({lat:0,lng:0},{lat:0,lng:1})-111.2)<.1);
 assert.ok(distanceKm(forts[4],forts[5])>24&&distanceKm(forts[4],forts[5])<26);
});

test('multiword searches combine names and terrain in either language',()=>{
 assert.deepEqual(searchForts('  fort   RAIGAD ').map(f=>f.id),['05']);
 assert.deepEqual(searchForts('लोहगड hill').map(f=>f.id),['03']);
 assert.deepEqual(searchForts('maritime raigad'),[]);
 assert.equal(searchForts('  ','coast').length,4);
});

test('filtered GeoJSON preserves the original feature IDs and catalog',()=>{
 const selected=collection(searchForts('maritime','coast'));
 assert.deepEqual(selected.features.map(f=>f.id),['1739-004','1739-008','1739-010','1739-011']);
 assert.equal(collection().features.length,11);
});

test('comparison links restore a pin and keep old single-fort links usable',()=>{
 const [a,b]=forts;
 assert.deepEqual(selectionFromHash(selectionHash(a,b)),{selected:a,pinned:b});
 assert.deepEqual(selectionFromHash('#fort=01'),{selected:a,pinned:null});
 assert.deepEqual(selectionFromHash('#fort=bad&pin=12'),{selected:forts[4],pinned:null});
 assert.equal(selectionHash(a,null),'#fort=01');
});

test('rank only matching forts by distance without reordering the atlas',()=>{
 const pin=forts[4];
 const ranked=byDistance(forts,pin);
 assert.equal(ranked[0],pin);
 for(let i=1;i<ranked.length;i++){
  assert.ok(distanceKm(pin,ranked[i-1])<=distanceKm(pin,ranked[i]));
 }
 assert.equal(forts[0].id,'01');
 assert.equal(byDistance(searchForts('','coast'),pin).length,4);
});

test('DMS conversion preserves western and southern signs',()=>{
 assert.equal(fromDms([-19,30,0]),-19.5);
 assert.equal(fromDms([-0,30,0]),-0.5);
 assert.throws(()=>fromDms([19,60,0]),RangeError);
 assert.throws(()=>fromDms([19,0,NaN]),RangeError);
});

const test=require('node:test');
const assert=require('node:assert/strict');
const Track=require('./track.js');
const point={lon:20,lat:42,date:'2024-02-29',label:'Station'};
test('export roundtrip, chronological order, stable ties',()=>{
  const later={...point,date:'2024-03-04'};
  const tie={...point,label:'B'};
  assert.deepEqual(Track.parse(Track.build([later,point,tie])),[point,tie,later]);
});
test('malformed points and overflow rejected',()=>{
  for(const delta of [{lon:181},{lat:-91},{lat:'4'},{date:'2023-02-29'},{date:'2024-03-1'},{label:'   '}])
    assert.throws(()=>Track.parse(Track.build([{...point,...delta}])));
  assert.throws(()=>Track.parse(Track.build([])));
  assert.throws(()=>Track.parse(Track.build(Array(1501).fill(point))));
});
test('world projection and dateline split',()=>{
  assert.deepEqual(Track.project({lon:0,lat:0}),[360,180]);
  const a={lon:175,lat:10}, b={lon:-175,lat:0};
  assert.deepEqual(Track.segments(a,b),[[710,160,720,170],[0,170,10,180]]);
  assert.deepEqual(Track.segments(b,a),[[10,180,0,170],[720,170,710,160]]);
  assert.ok(Track.segments({lon:180,lat:0},{lon:-180,lat:8}).flat().every(Number.isFinite));
});

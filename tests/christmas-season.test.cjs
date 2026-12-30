const assert=require('node:assert/strict');
const test=require('node:test');
const load=()=>import('../supabase/functions/findit-api/game-logic.mjs');
test('Christmas is available only 1–29 December, UK time',async()=>{
  const {christmasPackAvailable}=await load();
  for(const [date,expected] of [['2026-11-30T23:59:59Z',false],['2026-12-01T00:00:00Z',true],['2026-12-25T12:00:00Z',true],['2026-12-29T23:59:59Z',true],['2026-12-30T00:00:00Z',false],['2026-12-31T12:00:00Z',false],['2027-01-01T00:00:00Z',false],['2027-12-01T00:00:00Z',true],['2027-07-01T00:00:00Z',false]])assert.equal(christmasPackAvailable(new Date(date)),expected,date);
});

const assert=require('node:assert/strict');
const test=require('node:test');
test('Halloween is available only 25–31 October in UK time, including clock change',async()=>{
 const {halloweenPackAvailable,christmasPackAvailable}=await import('../supabase/functions/findit-api/game-logic.mjs');
 for(const [date,expected] of [['2026-10-24T22:59:59Z',false],['2026-10-24T23:00:00Z',true],['2026-10-25T01:00:00Z',true],['2026-10-31T23:59:59Z',true],['2026-11-01T00:00:00Z',false],['2026-12-25T12:00:00Z',false],['2027-10-24T23:00:00Z',true],['2027-11-01T00:00:00Z',false]])assert.equal(halloweenPackAvailable(new Date(date)),expected,date);
 assert.equal(christmasPackAvailable(new Date('2026-12-29T23:59:59Z')),true);
 assert.equal(christmasPackAvailable(new Date('2026-12-30T00:00:00Z')),false);
});

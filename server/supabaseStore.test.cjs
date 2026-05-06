const assert = require('node:assert/strict');
const { parseSupabaseResponse } = require('./utils/supabaseStore');

async function createResponse({ ok, status, text }) {
  return {
    ok,
    status,
    text: async () => text,
  };
}

(async () => {
  assert.equal(await parseSupabaseResponse(await createResponse({ ok: true, status: 201, text: '' })), null);

  assert.deepEqual(
    await parseSupabaseResponse(await createResponse({ ok: true, status: 200, text: '[{"id":1}]' })),
    [{ id: 1 }]
  );

  const missingResponse = await createResponse({ ok: false, status: 404, text: '{"message":"missing"}' });
  await assert.rejects(
    () => parseSupabaseResponse(missingResponse),
    /missing/
  );
})();

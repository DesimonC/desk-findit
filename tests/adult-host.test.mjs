import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

test('each host setup requires a fresh adult declaration, even with remembered terms', async () => {
  const elements = {};
  const document = {
    getElementById: id => elements[id] ??= { addEventListener(event, fn) { this[event] = fn; } },
    querySelectorAll: () => [],
    addEventListener(event, fn) { this[event] = fn; }
  };
  const calls = [];
  vm.runInNewContext(readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), {
    document, FindItSession: {clear() {}},
    FindItApp: {state: {}, navigate() {}, showMessage() {}},
    FindItAPI: {async post(action, data) { calls.push({action, data}); throw Error('mock'); }}
  });
  document.DOMContentLoaded();
  document.getElementById('photoTermsAccepted').checked = true;
  document.getElementById('hostDeclaration').checked = true;
  elements.hostButton.click();
  await elements.createGameButton.click();
  assert.equal(calls.length, 0);
  elements.hostDeclaration.checked = true;
  await elements.createGameButton.click();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].action, 'createGame');
  assert.equal(calls[0].data.hostConfirmed18Plus, true);
  elements.hostButton.click();
  assert.equal(elements.hostDeclaration.checked, false);
});

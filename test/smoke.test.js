const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

// Never connect anywhere: knex is lazy, so only a query would open a connection.
process.env.PG_TRANSITLOG_CONNECTION_STRING = 'postgres://test:test@127.0.0.1:1/transitlog';
process.env.PG_JORE_CONNECTION_STRING = 'postgres://test:test@127.0.0.1:1/jore';
delete process.env.ALLOWED_ORIGINS;
delete process.env.PORT;

const constants = require('../constants');
const { getQueryParamValues } = require('../utils');
const store = require('../store');

test('constants read env vars and have defaults', () => {
  assert.equal(constants.PG_JORE_CONNECTION_STRING, process.env.PG_JORE_CONNECTION_STRING);
  assert.equal(constants.ALLOWED_ORIGINS, 'https://dev.kartat.hsl.fi/kuljettaja/');
  assert.equal(constants.PORT, '3001');
});

test('getQueryParamValues handles a single date per line', () => {
  assert.deepEqual(getQueryParamValues({ 1001: { date: '2026-01-31' } }), [
    { lineId: '1001', date: '2026-01-31' },
  ]);
});

test('getQueryParamValues expands multiple dates per line', () => {
  assert.deepEqual(getQueryParamValues({ '31M2M': { date: ['2026-01-01', '2026-02-01'] } }), [
    { lineId: '31M2M', dateBegin: '2026-01-01' },
    { lineId: '31M2M', dateBegin: '2026-02-01' },
  ]);
  assert.deepEqual(getQueryParamValues({}), []);
});

test('store exports the DB functions', () => {
  for (const name of ['migrate', 'fetchRouteAlertsForDate', 'fetchUIMessages', 'addUIMessage']) {
    assert.equal(typeof store[name], 'function');
  }
});

test('admin view renders the message form', async () => {
  const { createEngine } = require('express-react-views');
  const render = createEngine();
  const views = path.join(__dirname, '..', 'views');
  const html = await new Promise((resolve, reject) => {
    render(path.join(views, 'admin.jsx'), { settings: { views } }, (err, out) =>
      err ? reject(err) : resolve(out)
    );
  });
  assert.match(html, /action="\/kuljettaja-server\/UIMessages"/);
  assert.match(html, /name="ui_message"/);
});

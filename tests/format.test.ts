import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatAirDate, formatRuntime, htmlToText, showChannel, showYears } from '../src/lib/format.ts'

test('htmlToText strips tags, scripts and decodes entities', () => {
  assert.equal(htmlToText('<p><b>Walter</b> &amp; Jesse&#39;s <i>plan</i></p>'), "Walter & Jesse's plan")
  assert.equal(htmlToText('<p>One</p><p>Two<br>Three</p>'), 'One\n\nTwo\nThree')
  assert.equal(htmlToText('<img src=x onerror="alert(1)">Hi<script>alert(1)</script>'), 'Hi')
  assert.equal(htmlToText(null), '')
})

test('formatAirDate does not shift dates across timezones', () => {
  assert.equal(formatAirDate('2008-01-20'), '20 Jan 2008')
  assert.equal(formatAirDate('2013-12-31'), '31 Dec 2013')
  assert.equal(formatAirDate(''), null)
  assert.equal(formatAirDate(null), null)
  assert.equal(formatAirDate('2020-13-01'), null)
})

test('showYears handles running, ended and missing dates', () => {
  assert.equal(showYears({ premiered: '2008-01-20', ended: '2013-09-29', status: 'Ended' }), '2008–2013')
  assert.equal(showYears({ premiered: '2022-02-18', ended: null, status: 'Running' }), '2022–present')
  assert.equal(showYears({ premiered: '2020-05-01', ended: '2020-08-01', status: 'Ended' }), '2020')
  assert.equal(showYears({ premiered: null, ended: null, status: null }), null)
})

test('showChannel prefers network, falls back to web channel', () => {
  assert.equal(showChannel({ network: { id: 1, name: 'AMC', country: { name: 'United States', code: 'US' } }, webChannel: null }), 'AMC (US)')
  assert.equal(showChannel({ network: null, webChannel: { id: 2, name: 'Apple TV+', country: null } }), 'Apple TV+')
  assert.equal(showChannel({ network: null, webChannel: null }), null)
})

test('formatRuntime', () => {
  assert.equal(formatRuntime(47), '47 min')
  assert.equal(formatRuntime(90), '1 h 30 min')
  assert.equal(formatRuntime(null), null)
})

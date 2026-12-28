// The h1 is the first thing that a visitor reads, and Google can use it as the title of the result.
// The name alone says nothing, so the tagline is part of the h1. It keeps its small style: the page
// must look the same, and all of the heading text stays visible (search engines distrust hidden text).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../site/index.html'), 'utf8');

test('the home page has one main heading that names the stream and says what it is', () => {
	const headings = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
	assert.deepEqual(headings, ['blunderellaman Chess on stream. Blunders included.']);
});

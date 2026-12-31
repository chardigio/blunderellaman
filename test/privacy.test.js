// A policy is a promise, so these tests pin the parts that a later edit must not lose: how a person asks
// us to delete data, and each fact that comes from the code. blunderellaman stands on its own (STA-3593),
// so the page names no other brand. It also loads nothing from another company and counts nobody.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SITE = path.join(__dirname, '..', 'site');
const read = file => fs.readFileSync(path.join(SITE, file), 'utf8');
const policy = () => read('privacy/index.html');
const text = html =>
	html
		.replace(/<!--[\s\S]*?-->|<style>[\s\S]*?<\/style>/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');

test('the policy has a date, and it names only blunderellaman', () => {
	assert.match(text(policy()), /Last updated [A-Z][a-z]+ \d{1,2}, \d{4}/);
	assert.doesNotMatch(policy(), /stardust|strdst/i);
});

test('a person can ask us to delete data', () => {
	assert.match(policy(), /delete[\s\S]{0,80}href="mailto:digimatechess@gmail\.com"/);
});

test('the policy says what the site and the stream keep', () => {
	const copy = text(policy());
	for (const fact of [/IP address/, /100 days/, /30 days at most/, /no cookies/, /Google Fonts/, /chess\.com/, /Twitch chat/, /subscribes/, /gift/, /Anthropic/]) {
		assert.match(copy, fact);
	}
});

test('the page loads nothing from another company and does not count its visitors', () => {
	const html = policy();
	const loads = [...html.matchAll(/<(?:link|script|img|iframe)\b[^>]*>/g)].map(m => m[0]).filter(tag => !tag.includes('rel="canonical"'));
	assert.deepEqual(loads.filter(tag => /(?:href|src)="(?:https?:)?\/\//.test(tag)), []);
	assert.doesNotMatch(html, /<script|@import|url\(/);
});

test('the copy follows the house rules', () => {
	assert.ok(!policy().includes(String.fromCharCode(0x2014)), 'an em-dash');
	assert.doesNotMatch(policy(), /\bbands?\b/i);
});

test('a visitor and a search engine can find the policy', () => {
	assert.match(read('index.html').match(/<footer>[\s\S]*<\/footer>/)[0], /<a href="\/privacy\/">/);
	assert.ok(read('sitemap.xml').includes('<loc>https://blunderellaman.com/privacy/</loc>'));
});

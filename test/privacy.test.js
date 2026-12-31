// A policy is a promise, so these tests pin the parts that a later edit must not lose: who answers
// for the data, how a person asks us to delete it, and each fact that comes from the code. They also
// keep the promises of the page itself: it loads nothing from another company and it counts nobody.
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

test('the policy names the company, its address, and the date', () => {
	const copy = text(policy());
	for (const part of ['Stardust Labs LLC', '28 Dutchess Terrace', 'Beacon, NY 12508']) assert.ok(copy.includes(part), part);
	assert.match(copy, /Last updated [A-Z][a-z]+ \d{1,2}, \d{4}/);
});

test('a person can ask us to delete data', () => {
	const choices = policy().match(/<section id="choices">([\s\S]*?)<\/section>/)[1];
	assert.match(choices, /delete/);
	assert.match(choices, /href="mailto:privacy@stardustlabs\.io"/);
});

test('the policy says what the site and the stream keep', () => {
	const copy = text(policy());
	for (const fact of [/IP address/, /100 days/, /30 days at most/, /no cookies/, /Google Fonts/, /chess\.com/, /Twitch chat/, /subscribers/, /gift/, /Anthropic/]) {
		assert.match(copy, fact);
	}
});

test('each link in the contents has its section', () => {
	const html = policy();
	const targets = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
	assert.ok(targets.length > 5);
	assert.deepEqual(targets.filter(id => !html.includes(`<section id="${id}">`)), []);
});

test('the page loads nothing from another company and does not count its visitors', () => {
	const html = policy();
	const loads = [...html.matchAll(/<(?:link|script|img|iframe)\b[^>]*>/g)].map(m => m[0]).filter(tag => !tag.includes('rel="canonical"'));
	assert.deepEqual(loads.filter(tag => /(?:href|src)="(?:https?:)?\/\//.test(tag)), []);
	assert.doesNotMatch(html, /<script|@import|url\(/);
});

test('the policy names the files of the two other policies', () => {
	const comments = (policy().match(/<!--[\s\S]*?-->/g) || []).join('\n');
	for (const site of ['stardustlabs_dot_io', 'strdst_dot_app']) assert.ok(comments.includes(`services/website_${site}/src/privacy/index.html`), site);
});

test('the copy follows the house rules', () => {
	assert.ok(!policy().includes(String.fromCharCode(0x2014)), 'an em-dash');
	assert.doesNotMatch(policy(), /\bbands?\b/i);
});

test('a visitor and a search engine can find the policy', () => {
	assert.match(read('index.html').match(/<footer>[\s\S]*<\/footer>/)[0], /<a href="\/privacy\/">/);
	assert.ok(read('sitemap.xml').includes('<loc>https://blunderellaman.com/privacy/</loc>'));
});

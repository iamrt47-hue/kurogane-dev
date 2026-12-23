import assert from 'node:assert/strict';import {parse} from '../../prototype-v04/js/terminal.js';for(const [cmd,kind] of [['ls','ls'],['open satglobe','profile'],['open akatsuki-net','profile'],['open datanet','profile'],['lang ja','lang'],['visual sphere','visual'],['open unknown','unknown'],['ls; whoami','unknown'],['open satglobe extra','unknown'],['<script>alert(1)</script>','unknown']])assert.equal(parse(cmd).kind,kind,cmd);console.log('10 parser checks passed');

import {systems} from '../../prototype-v04/js/registry.js';
import {readFileSync} from 'node:fs';
assert.equal(systems.length,13);
assert.equal(new Set(systems.map(s=>s.id)).size,13);
assert.equal(new Set(systems.flatMap(s=>s.aliases)).size,systems.flatMap(s=>s.aliases).length);
for(const s of systems){for(const cmd of ['open','status','launch'])assert.equal(parse(cmd+' '+s.id).system,s);}
for(const [cmd,kind] of [['ls divisions','divisions'],['search stem cell','search'],['search 生命科学','search'],['open kobe-genesis','profile'],['launch https://example.com','unknown'],['launch hagane extra','unknown'],['status nonexistent','unknown']])assert.equal(parse(cmd).kind,kind);
const locales=['en','ja'].map(l=>JSON.parse(readFileSync(new URL('../../prototype-v04/i18n/'+l+'.json',import.meta.url))));
assert.deepEqual(Object.keys(locales[0]).sort(),Object.keys(locales[1]).sort());
for(const s of systems)for(const l of locales)for(const k of [s.key,s.key+'Desc',s.state,s.division,s.graphic])assert.ok(l[k],k);
console.log('Expanded registry, parser and localization checks passed');

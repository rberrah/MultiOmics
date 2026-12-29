import assert from 'node:assert/strict';
import {scientificDescriptionFr,localizedScientificDescription} from '../src/lib/components/scientific-copy.js';
const keys=Object.keys(scientificDescriptionFr);
assert.equal(keys.length,17);
for(const key of keys){
 assert.equal(localizedScientificDescription(key,'en'),key);
 assert.equal(localizedScientificDescription(key,'fr'),scientificDescriptionFr[key]);
 assert.notEqual(localizedScientificDescription(key,'fr'),key);
}
assert.equal(localizedScientificDescription('lmerTest','fr'),'lmerTest');
assert.equal(localizedScientificDescription('subject_id','fr'),'subject_id');
assert.equal(localizedScientificDescription(null,'fr'),'');
assert.match(localizedScientificDescription(keys.find(k=>k.startsWith('Exploratory iterative')),'fr'),/à titre indicatif uniquement/);
assert.match(localizedScientificDescription(keys.find(k=>k.startsWith('The curated pathway')),'fr'),/Aucun flux métabolique/);
console.log('Scientific display bilingual copy: 17 exact keys, preserved raw identifiers');

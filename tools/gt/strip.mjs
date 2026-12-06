import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import fs from 'fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const dir = './public/assets/ph_lo/';
for (const f of fs.readdirSync(dir)) { const doc = await io.read(dir + f); for (const t of doc.getRoot().listTextures()) t.dispose(); await io.write(dir + f, doc); }
console.log('ok');

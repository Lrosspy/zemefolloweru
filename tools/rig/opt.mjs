import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,resample,quantize} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read('knight.glb');
await doc.transform(prune(),dedup(),resample(),quantize({quantizePosition:14,quantizeNormal:10}));
await io.write('knight-opt.glb',doc);

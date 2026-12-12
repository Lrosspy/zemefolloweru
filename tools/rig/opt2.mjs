import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,resample,quantize,textureCompress} from '@gltf-transform/functions';import sharp from 'sharp';
const [,,src,dst,tex]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(src);
await doc.transform(prune(),dedup(),resample(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[+tex||1024,+tex||1024]}),quantize({quantizePosition:14,quantizeNormal:10}));
await io.write(dst,doc);

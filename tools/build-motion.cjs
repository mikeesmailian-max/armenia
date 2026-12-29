// Repack the existing animation source for startup. Keep the original skeleton,
// transforms and samples, omitting the mannequin meshes and unused clips.
const fs = require("node:fs");
const path = require("node:path");
const models = path.join(__dirname, "..", "models");
const js = fs.readFileSync(path.join(models, "anim.js"), "utf8");
const source = Buffer.from(js.match(/MDL\.anim="([^"]+)"/)[1], "base64");
const end = 20 + source.readUInt32LE(12);
const doc = JSON.parse(source.subarray(20, end).toString());
const bin = source.subarray(end + 8);
const views = [], accessors = [], parts = [], indices = new Map();
let offset = 0;
function copy(index) {
  if (indices.has(index)) return indices.get(index);
  const data = doc.accessors[index], view = doc.bufferViews[data.bufferView];
  if (view.buffer !== 0 || view.byteLength % 4 || data.sparse) throw Error("Unexpected GLB layout");
  const start = view.byteOffset || 0;
  parts.push(bin.subarray(start, start + view.byteLength));
  indices.set(index, accessors.length);
  accessors.push({ ...data, bufferView: views.length });
  views.push({ ...view, byteOffset: offset });
  offset += view.byteLength;
  return indices.get(index);
}
delete doc.materials;
delete doc.meshes;
for (const n of doc.nodes) { delete n.mesh; delete n.skin; }
for (const skin of doc.skins) skin.inverseBindMatrices = copy(skin.inverseBindMatrices);
doc.animations = doc.animations.filter(a => ["idle","walk","run"].includes(a.name));
if (doc.animations.length !== 3) throw Error("Missing locomotion clips");
for (const a of doc.animations) for (const sampler of a.samplers) {
  sampler.input = copy(sampler.input);
  sampler.output = copy(sampler.output);
}
Object.assign(doc, { accessors, bufferViews: views, buffers: [{byteLength: offset}] });
const json = Buffer.from(JSON.stringify(doc));
const padded = Buffer.alloc(Math.ceil(json.length/4)*4, 32);
json.copy(padded);
const header = Buffer.from(source.subarray(0,20));
header.writeUInt32LE(28 + padded.length + offset, 8);
header.writeUInt32LE(padded.length, 12);
const chunk = Buffer.from(source.subarray(end,end+8));
chunk.writeUInt32LE(offset);
const glb = Buffer.concat([header, padded, chunk, ...parts]);
fs.writeFileSync(path.join(models, "motion.js"),
  'window.MDL=window.MDL||{};window.MDL.anim="' + glb.toString("base64") + '";\n');

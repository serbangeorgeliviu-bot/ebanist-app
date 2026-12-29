/* Pune cele două proiecte ale EP02 (exportate de ../ep02-hidden-bed/export.cjs) în vid-lux/, cu nume italiene, pentru scene-rec.cjs.   node prep.cjs <geo> */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../.."), G = process.argv[2];
const IT = [["Wardrobe", "Armadio"], ["Bookcase", "Libreria"], ["Bed niche", "Nicchia letto"], ["Upper", "Pensile"], ["Bed box", "Cassone letto"], ["Desk top", "Piano scrivania"], ["Hidden bed — studio", "Letto nascosto, 18 m²"], ["Hidden bed — fold-down part", "Letto nascosto, parte mobile"]];
fs.mkdirSync(path.join(ROOT, "vid-lux"), { recursive: true });
for (const k of ["studio", "fold"]) { let s = JSON.stringify(JSON.parse(fs.readFileSync(path.join(G, k + ".json"))).project); for (const [a, b] of IT) s = s.split(a).join(b); fs.writeFileSync(path.join(ROOT, "vid-lux", "letto-" + k + ".proj.json"), s); }

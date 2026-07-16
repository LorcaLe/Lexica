import Vocabulary from '../models/Vocabulary.js';

const escapeRegex = (text = '') => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export async function listVocabulary(req, res) {
  const { q = '', type, difficulty, favorite, sort = 'newest', page = 1, limit = 10 } = req.query;
  const filter = {};
  if (q.trim()) { const search = new RegExp(escapeRegex(q.trim()), 'i'); filter.$or = [{ english: search }, { german: search }, { vietnamese: search }, { type: search }]; }
  if (type) filter.type = type;
  if (difficulty) filter.difficulty = difficulty;
  if (favorite === 'true') filter.favorite = true;
  const order = { az: { english: 1 }, za: { english: -1 }, oldest: { createdAt: 1 }, newest: { createdAt: -1 } }[sort] || { createdAt: -1 };
  const safePage = Math.max(Number(page), 1), safeLimit = Math.min(Math.max(Number(limit), 1), 100);
  const [items, total] = await Promise.all([Vocabulary.find(filter).sort(order).skip((safePage - 1) * safeLimit).limit(safeLimit), Vocabulary.countDocuments(filter)]);
  res.json({ items, total, page: safePage, pages: Math.ceil(total / safeLimit) });
}
export async function getVocabulary(req, res) { const item = await Vocabulary.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Vocabulary not found.' }); res.json(item); }
export async function createVocabulary(req, res) { const item = await Vocabulary.create(req.body); res.status(201).json(item); }
export async function updateVocabulary(req, res) { const item = await Vocabulary.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!item) return res.status(404).json({ message: 'Vocabulary not found.' }); res.json(item); }
export async function deleteVocabulary(req, res) { const item = await Vocabulary.findByIdAndDelete(req.params.id); if (!item) return res.status(404).json({ message: 'Vocabulary not found.' }); res.status(204).end(); }
export async function toggleFavorite(req, res) { const item = await Vocabulary.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Vocabulary not found.' }); item.favorite = !item.favorite; await item.save(); res.json(item); }
export async function randomVocabulary(req, res) { const [item] = await Vocabulary.aggregate([{ $sample: { size: 1 } }]); if (!item) return res.status(404).json({ message: 'Add vocabulary first.' }); res.json(item); }

export async function statistics(req, res) { const all = await Vocabulary.find().lean(); 
  const words = all.flatMap((x) => [x.english, x.german, x.vietnamese]); 
  const lengths = words.map((x) => x.length); 
  const byLength = [...words].sort((a, b) => a.length - b.length); 
  res.json({ totalWords: all.length, averageLength: lengths.length ? +(lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1) : 0, shortestWord: byLength[0] || '—', longestWord: byLength.at(-1) || '—', latestAdded: all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null, favoriteCount: all.filter(x => x.favorite).length }); }

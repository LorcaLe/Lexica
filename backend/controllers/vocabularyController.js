import Vocabulary from '../models/Vocabulary.js';

const escapeRegex = (text = '') => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listVocabulary(req, res) {
  const { q = '', type, difficulty, favorite, sort = 'newest', page = 1, limit = 10 } = req.query;
  const filter = { owner: req.user._id };
  if (q.trim()) {
    const search = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { english: search },
      { german: search },
      { vietnamese: search },
      { type: search },
    ];
  }
  if (type) filter.type = type;
  if (difficulty) filter.difficulty = difficulty;
  if (favorite === 'true') filter.favorite = true;
  const order = {
    az: { english: 1 },
    za: { english: -1 },
    oldest: { createdAt: 1 },
    newest: { createdAt: -1 },
  }[sort] || { createdAt: -1 };
  const safePage = Math.max(Number(page), 1),
    safeLimit = Math.min(Math.max(Number(limit), 1), 100);
  const [items, total] = await Promise.all([
    Vocabulary.find(filter)
      .sort(order)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Vocabulary.countDocuments(filter),
  ]);
  res.json({ items, total, page: safePage, pages: Math.ceil(total / safeLimit) });
}

// req.vocabularyItem is already loaded (and ownership already verified)
// by the checkOwnership middleware that runs before this on every route
// that targets a single word, so there's no need to query it again here.
export async function getVocabulary(req, res) {
  res.json(req.vocabularyItem);
}

export async function createVocabulary(req, res) {
  const item = await Vocabulary.create({ ...req.body, owner: req.user._id });
  res.status(201).json(item);
}

export async function updateVocabulary(req, res) {
  // Ignore owner/_id even if present in the body — ownership can only ever
  // come from the authenticated user, never from client input.
  const { owner, _id, ...updates } = req.body;
  Object.assign(req.vocabularyItem, updates);
  await req.vocabularyItem.save();
  res.json(req.vocabularyItem);
}

export async function deleteVocabulary(req, res) {
  await req.vocabularyItem.deleteOne();
  res.status(204).end();
}

export async function toggleFavorite(req, res) {
  req.vocabularyItem.favorite = !req.vocabularyItem.favorite;
  await req.vocabularyItem.save();
  res.json(req.vocabularyItem);
}

export async function randomVocabulary(req, res) {
  const [item] = await Vocabulary.aggregate([
    { $match: { owner: req.user._id } },
    { $sample: { size: 1 } },
  ]);
  if (!item) return res.status(404).json({ message: 'Add vocabulary first.' });
  res.json(item);
}

export async function statistics(req, res) {
  const all = await Vocabulary.find({ owner: req.user._id }).lean();
  const words = all.flatMap((x) => [x.english, x.german, x.vietnamese]);
  const lengths = words.map((x) => x.length);
  const byLength = [...words].sort((a, b) => a.length - b.length);
  res.json({
    totalWords: all.length,
    averageLength: lengths.length
      ? +(lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1)
      : 0,
    shortestWord: byLength[0] || '—',
    longestWord: byLength.at(-1) || '—',
    latestAdded: all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null,
    favoriteCount: all.filter((x) => x.favorite).length,
  });
}

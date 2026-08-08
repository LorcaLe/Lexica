import Vocabulary from '../models/Vocabulary.js';

// Loads the vocabulary entry and confirms it belongs to the logged-in
// user before letting the request reach the controller. Runs after
// requireAuth (needs req.user) and validateObjectId (needs a valid id).
export async function checkOwnership(req, res, next) {
  const item = await Vocabulary.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Vocabulary not found.' });

  if (item.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'You can only edit or delete your own words.' });
  }

  req.vocabularyItem = item;
  next();
}

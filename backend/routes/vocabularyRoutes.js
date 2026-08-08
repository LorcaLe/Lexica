import { Router } from 'express';
import * as controller from '../controllers/vocabularyController.js';
import {
  validateCreate,
  validateUpdate,
  validateObjectId,
} from '../middleware/validateVocabulary.js';
import { requireAuth } from '../middleware/auth.js';
import { checkOwnership } from '../middleware/checkOwnership.js';

const router = Router();

// Every route below requires a logged-in user. Routes that target one
// specific word (:id) also run checkOwnership, so a user can only ever
// read, edit, or delete words that belong to them.
router.use(requireAuth);

router.get('/', controller.listVocabulary);
router.post('/', validateCreate, controller.createVocabulary);
router.get('/statistics', controller.statistics);
router.get('/random', controller.randomVocabulary);
router.get('/:id', validateObjectId, checkOwnership, controller.getVocabulary);
router.put('/:id', validateObjectId, checkOwnership, validateUpdate, controller.updateVocabulary);
router.delete('/:id', validateObjectId, checkOwnership, controller.deleteVocabulary);
router.patch('/:id/favorite', validateObjectId, checkOwnership, controller.toggleFavorite);

export default router;

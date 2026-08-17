import { Router } from 'express';
import { addTextNote, deleteTextNote } from '../controllers/text.controller.js';

const router = Router();

// POST /api/gallery/:code/text -> Add a text note to a gallery
router.post('/:code/text', addTextNote);

// DELETE /api/text/:id -> Delete a text note by ID
router.delete('/text/:id', deleteTextNote);

export default router;

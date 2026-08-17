import { addTextNoteService, deleteTextNoteService } from '../services/text.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Controller to add a text note to a gallery.
 */
export const addTextNote = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { content, title } = req.body || {};

    const note = await addTextNoteService(code, content, title);

    return sendSuccess(res, 201, 'Text note added successfully', note);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to delete a text note by ID.
 */
export const deleteTextNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteTextNoteService(id);
    return sendSuccess(res, 200, 'Text note deleted successfully');
  } catch (error) {
    next(error);
  }
};

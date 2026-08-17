import { uploadDocumentsToGalleryService, deleteDocumentService } from '../services/document.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Controller to upload documents to a gallery by code.
 */
export const uploadDocuments = async (req, res, next) => {
  try {
    const { code } = req.params;
    const files = req.files;

    const documents = await uploadDocumentsToGalleryService(code, files);

    return sendSuccess(res, 201, `${documents.length} document(s) uploaded successfully`, documents);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to delete a document by ID.
 */
export const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteDocumentService(id);
    return sendSuccess(res, 200, 'Document deleted successfully');
  } catch (error) {
    next(error);
  }
};

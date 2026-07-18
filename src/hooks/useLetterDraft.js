import { useState } from 'react';
import { saveLetterDraft } from '../services/letterService';

export const useLetterDraft = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [draftId, setDraftId] = useState(null);

  const saveDraft = async (formData) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const newId = await saveLetterDraft(
        draftId, 
        formData
      );
      setDraftId(newId);
      return newId;
    } catch (err) {
      console.error("Save Draft Error:", err);
      setSaveError(err.message || 'Failed to save the draft. Please try again.');
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  return { saveDraft, isSaving, saveError, draftId };
};

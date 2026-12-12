const key = owner => `bienestar:record-draft:demo:${owner}`;
export const readRecordDraft = async owner => JSON.parse(localStorage.getItem(key(owner)));
export const writeRecordDraft = async (owner, value) => localStorage.setItem(key(owner), JSON.stringify(value));
export const removeRecordDraft = async owner => localStorage.removeItem(key(owner));

const path = require("path");

// Phones often send resumes with a generic or odd file type (for example
// "application/octet-stream"), or a name with no extension. Work out the real
// type from the file itself so these resumes still reach the company.
const TYPES = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain",
};

const MIME_TO_EXTENSION = {
  "application/pdf": ".pdf",
  "application/x-pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.ms-word": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "text/plain": ".txt",
};

function sniffExtension(buffer) {
  if (!buffer || buffer.length < 4) return null;
  if (buffer.subarray(0, 4).toString("latin1") === "%PDF") return ".pdf";
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    return buffer.includes(Buffer.from("word/")) ? ".docx" : null;
  }
  if (buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0) return ".doc";
  return null;
}

function looksLikeText(buffer) {
  const sample = buffer.subarray(0, 2048);
  return sample.length > 0 && !sample.includes(0);
}

// Returns the file with a correct name and type, or null if it isn't a
// PDF, DOC, DOCX or TXT resume.
function normalizeResumeFile(file) {
  if (!file || !file.buffer) return null;
  const nameExtension = path.extname(file.originalname || "").toLowerCase();
  let extension = sniffExtension(file.buffer);

  if (!extension) {
    const claimed = TYPES[nameExtension] ? nameExtension : MIME_TO_EXTENSION[file.mimetype];
    // Only plain text has no signature; binary formats must match their signature.
    if (claimed === ".txt" && looksLikeText(file.buffer)) extension = ".txt";
  }
  if (!extension) return null;

  const base = path.basename(file.originalname || "resume", nameExtension || undefined) || "resume";
  return {
    ...file,
    originalname: `${base}${extension}`,
    mimetype: TYPES[extension],
  };
}

module.exports = { normalizeResumeFile, RESUME_TYPES: TYPES };

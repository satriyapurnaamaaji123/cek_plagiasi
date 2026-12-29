import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

export async function extract(file: File) {
  const buf = await file.arrayBuffer();
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    return (await extractText(pdf, { mergePages: true })).text;
  }
  if (name.endsWith(".docx"))
    return (await mammoth.extractRawText({ buffer: Buffer.from(buf) })).value;
  if (name.endsWith(".txt")) return new TextDecoder().decode(buf);
  throw new Error("Format harus PDF, DOCX, atau TXT.");
}

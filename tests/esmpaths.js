import { fileURLToPath } from "url";
import { dirname as pathDirname } from "path";

export function fileName(metaUrl) {
  return fileURLToPath(metaUrl);
}
export function dirName(metaUrl) {
  return pathDirname(fileURLToPath(metaUrl));
}
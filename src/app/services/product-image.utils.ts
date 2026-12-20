export const MAX_PRODUCT_UPLOAD_BYTES = 4 * 1024 * 1024;

export function exceedsProductUploadLimit(files: readonly Pick<File, 'size'>[]): boolean {
  return files.reduce((total, file) => total + file.size, 0) > MAX_PRODUCT_UPLOAD_BYTES;
}

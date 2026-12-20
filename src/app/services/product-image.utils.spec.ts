import { exceedsProductUploadLimit, MAX_PRODUCT_UPLOAD_BYTES } from './product-image.utils';

describe('product image upload limits', () => {
  it('allows uploads up to the API total size limit', () => {
    expect(exceedsProductUploadLimit([{ size: MAX_PRODUCT_UPLOAD_BYTES }])).toBeFalse();
  });

  it('rejects uploads larger than the API total size limit', () => {
    expect(exceedsProductUploadLimit([
      { size: MAX_PRODUCT_UPLOAD_BYTES / 2 },
      { size: MAX_PRODUCT_UPLOAD_BYTES / 2 + 1 }
    ])).toBeTrue();
  });
});

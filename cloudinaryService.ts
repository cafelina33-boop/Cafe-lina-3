import { v2 as cloudinary } from 'cloudinary';

let isCloudinaryConfigured = false;

// Safe lazy-initialization to prevent server crashes if environment variables are missing
export function initCloudinary() {
  if (isCloudinaryConfigured) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret
    });
    isCloudinaryConfigured = true;
    console.log('Cloudinary successfully configured from environment variables.');
  } else {
    // Graceful fallback config or alert (will log a warning instead of hard crashing on startup)
    console.warn('Cloudinary environment variables are not fully configured. Using passive mode.');
  }
}

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
}

/**
 * Uploads a base64 image string to Cloudinary, optimizing it automatically.
 * Validates image type and file size beforehand.
 * Returns both the secure URL and the public ID.
 */
export async function uploadImageDetailed(
  base64Str: string,
  folder = 'careland-products'
): Promise<CloudinaryUploadResult> {
  initCloudinary();

  if (!isCloudinaryConfigured) {
    console.warn('Cloudinary not configured. Returning original base64 as secure_url with empty public_id.');
    return { secure_url: base64Str, public_id: '' };
  }

  // 1. Validation for base64 data URI structure or existing URL
  if (!base64Str.startsWith('data:')) {
    // If it's already an HTTP URL (e.g. from unsplash or existing secure_url), just return it
    if (base64Str.startsWith('http://') || base64Str.startsWith('https://')) {
      return { secure_url: base64Str, public_id: getPublicIdFromUrl(base64Str) || '' };
    }
    throw new Error('Invalid image data. Must be a base64 data URI.');
  }

  // 2. Validate MIME Type (must be an image)
  const mimeMatch = base64Str.match(/^data:([^;]+);base64,/);
  if (!mimeMatch) {
    throw new Error('Could not parse image MIME type.');
  }
  const mimeType = mimeMatch[1];
  if (!mimeType.startsWith('image/')) {
    throw new Error(`Invalid file type: ${mimeType}. Only image uploads are permitted.`);
  }

  // 3. Validate File Size (approximate from base64 representation; max 5MB)
  const approximateSizeInBytes = (base64Str.length * 3) / 4;
  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB limit
  if (approximateSizeInBytes > maxSizeBytes) {
    const sizeInMb = (approximateSizeInBytes / (1024 * 1024)).toFixed(2);
    throw new Error(`File size too large (${sizeInMb}MB). Maximum allowed size is 5MB.`);
  }

  try {
    const response = await cloudinary.uploader.upload(base64Str, {
      folder: folder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto', fetch_format: 'auto' }
      ]
    });
    return {
      secure_url: response.secure_url,
      public_id: response.public_id
    };
  } catch (error: any) {
    console.error('Cloudinary API upload error:', error);
    throw new Error(`Cloudinary upload failed: ${error.message || error}`);
  }
}

/**
 * Uploads a base64 image string to Cloudinary, optimizing it automatically.
 * Returns the secure URL of the uploaded image.
 */
export async function uploadImage(base64Str: string, folder = 'careland'): Promise<string> {
  const result = await uploadImageDetailed(base64Str, folder);
  return result.secure_url;
}

/**
 * Extracts the public ID of an image from its Cloudinary secure URL
 */
export function getPublicIdFromUrl(url: string): string | null {
  if (!url || !url.includes('cloudinary.com')) return null;
  try {
    const parts = url.split('/upload/');
    if (parts.length < 2) return null;
    const path = parts[1]; // e.g., v1612345678/folder/public-id.jpg
    const withoutVersion = path.replace(/^v\d+\//, '');
    const extensionIndex = withoutVersion.lastIndexOf('.');
    if (extensionIndex > -1) {
      return withoutVersion.substring(0, extensionIndex);
    }
    return withoutVersion;
  } catch (err) {
    console.error('Error parsing public ID from Cloudinary URL:', err);
    return null;
  }
}

/**
 * Deletes an old image from Cloudinary using its secure URL
 */
export async function deleteImage(imageUrl: string): Promise<void> {
  const publicId = getPublicIdFromUrl(imageUrl);
  if (!publicId) return;
  await deleteImageByPublicId(publicId);
}

/**
 * Deletes an image from Cloudinary using its public_id directly
 */
export async function deleteImageByPublicId(publicId: string): Promise<void> {
  initCloudinary();

  if (!isCloudinaryConfigured || !publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
    console.log(`Successfully deleted Cloudinary image with public_id: ${publicId}`);
  } catch (error) {
    console.error(`Failed to delete Cloudinary image with public_id (${publicId}):`, error);
  }
}

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

type UploadResult = {
  secure_url: string;
  public_id: string;
  duration?: number;
  thumbnail_url?: string;
};

/**
 * Uploads a video buffer to Cloudinary and returns the playback URL plus
 * an auto-generated thumbnail. Runs server-side only (route handlers).
 */
export async function uploadVideo(buffer: Buffer, folder = 'viewport/videos'): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'video', folder, eager: [{ format: 'jpg', start_offset: '1' }] },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error('Cloudinary upload failed'));
        const thumbnail_url = result.eager?.[0]?.secure_url
          ?? result.secure_url.replace(/\.[^/.]+$/, '.jpg');
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          duration: result.duration,
          thumbnail_url,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function uploadImage(buffer: Buffer, folder = 'viewport/images'): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'image', folder },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error('Cloudinary upload failed'));
        resolve({ secure_url: result.secure_url, public_id: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

export default cloudinary;

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Sube un archivo (Buffer) o un dataURL (base64) a Cloudinary y devuelve la URL https
export function uploadBuffer(buffer: Buffer, folder = 'stylefreds'): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error || !result) return reject(error || new Error('Subida fallida'));
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export async function uploadDataUrl(dataUrl: string, folder = 'stylefreds'): Promise<string> {
  const result = await cloudinary.uploader.upload(dataUrl, { folder, resource_type: 'image' });
  return result.secure_url;
}

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
}

// Sube una imagen de la galería. Si es enorme la reduce a 2400 px máximo (misma proporción)
export function uploadGalleryImage(buffer: Buffer, folder: string): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 2400, height: 2400, crop: 'limit' }],
      },
      (error, result) => {
        if (error || !result) return reject(error || new Error('Subida fallida'));
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteCloudImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}

export default cloudinary;

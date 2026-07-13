/**
 * config/multer.js
 * Multer file upload middleware factory.
 * Creates storage engines for different upload categories.
 */

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../utils/AppError.js';

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
const MAX_FILE_SIZE = parseInt(process.env.UPLOAD_MAX_FILE_SIZE, 10) || 10 * 1024 * 1024; // 10MB

// Allowed MIME types per category
const MIME_TYPES = {
  documents: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ],
  images: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  receipts: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
};

// Upload sub-directories
export const UPLOAD_PATHS = {
  VEHICLE_DOCUMENTS: 'vehicles/documents',
  VEHICLE_IMAGES: 'vehicles/images',
  DRIVER_DOCUMENTS: 'drivers/documents',
  DRIVER_LICENSES: 'drivers/licenses',
  FUEL_RECEIPTS: 'fuel/receipts',
  MAINTENANCE_BILLS: 'maintenance/bills',
  EXPENSE_RECEIPTS: 'expenses/receipts',
  PROFILE_PHOTOS: 'users/profiles',
};

/**
 * Ensure upload directory exists.
 * @param {string} subDir
 * @returns {string} Full path
 */
const ensureDir = (subDir) => {
  const fullPath = path.join(UPLOAD_DIR, subDir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
  return fullPath;
};

/**
 * Create a Multer instance for a specific upload category.
 * @param {string} subDir - Upload sub-directory (use UPLOAD_PATHS)
 * @param {string[]} allowedMimes - Array of allowed MIME types
 * @param {number} maxSizeBytes - File size limit in bytes
 * @returns {multer.Multer}
 */
export const createUploader = (
  subDir,
  allowedMimes = MIME_TYPES.documents,
  maxSizeBytes = MAX_FILE_SIZE,
) => {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dest = ensureDir(subDir);
      cb(null, dest);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueName = `${uuidv4()}${ext}`;
      cb(null, uniqueName);
    },
  });

  const fileFilter = (_req, file, cb) => {
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          `Invalid file type: ${file.mimetype}. Allowed: ${allowedMimes.join(', ')}`,
          400,
          'INVALID_FILE_TYPE',
        ),
        false,
      );
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxSizeBytes,
      files: 5, // max 5 files per request
    },
  });
};

// ── Pre-built uploaders per module ─────────────────────────────

export const vehicleDocUploader = createUploader(
  UPLOAD_PATHS.VEHICLE_DOCUMENTS,
  MIME_TYPES.documents,
);

export const vehicleImageUploader = createUploader(
  UPLOAD_PATHS.VEHICLE_IMAGES,
  MIME_TYPES.images,
);

export const driverDocUploader = createUploader(
  UPLOAD_PATHS.DRIVER_DOCUMENTS,
  MIME_TYPES.documents,
);

export const driverLicenseUploader = createUploader(
  UPLOAD_PATHS.DRIVER_LICENSES,
  MIME_TYPES.documents,
);

export const fuelReceiptUploader = createUploader(
  UPLOAD_PATHS.FUEL_RECEIPTS,
  MIME_TYPES.receipts,
);

export const maintenanceBillUploader = createUploader(
  UPLOAD_PATHS.MAINTENANCE_BILLS,
  MIME_TYPES.receipts,
);

export const expenseReceiptUploader = createUploader(
  UPLOAD_PATHS.EXPENSE_RECEIPTS,
  MIME_TYPES.receipts,
);

export const profilePhotoUploader = createUploader(
  UPLOAD_PATHS.PROFILE_PHOTOS,
  MIME_TYPES.images,
  2 * 1024 * 1024, // 2MB for profile photos
);

export default {
  createUploader,
  UPLOAD_PATHS,
  MIME_TYPES,
  vehicleDocUploader,
  vehicleImageUploader,
  driverDocUploader,
  driverLicenseUploader,
  fuelReceiptUploader,
  maintenanceBillUploader,
  expenseReceiptUploader,
  profilePhotoUploader,
};

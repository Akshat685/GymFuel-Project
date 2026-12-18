import { createHash } from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import sharp from 'sharp';

// Store the image with the record, but only send its version in JSON.
export function foodPhotoFields(schema) {
  schema.add({
    imageData: { type: Buffer, select: false },
    imageVersion: String,
  });
  // select:false does not apply to a freshly created or updated document.
  schema.set('toJSON', {
    transform(_doc, record) {
      delete record.imageData;
    },
  });
}

const parseRecord = express.json({ limit: 2160 * 1024 });
const maxBytes = 1536 * 1024;
const invalid = 'Choose a valid JPG, PNG or WebP photo.';

// Only authenticated food writes need extra space for the encoded photo.
export function readFoodRecord(req, res, next) {
  parseRecord(req, res, async (error) => {
    if (error?.status === 413) return res.status(413).json({ message: 'The upload is too large.' });
    if (error || !req.body || Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Invalid record.' });
    }
    const { image, ...record } = req.body;
    let size;
    try {
      size = Buffer.byteLength(JSON.stringify(record));
    } catch {
      return res.status(400).json({ message: 'Invalid record.' });
    }
    if (size > 100 * 1024) {
      return res.status(413).json({ message: 'The record is too large.' });
    }
    // Omit to keep the current photo. Explicit null removes it.
    if (image === undefined) return next();
    if (image === null) {
      req.photo = { imageData: null, imageVersion: null };
      return next();
    }
    const match =
      typeof image === 'string' &&
      /^data:image\/(jpeg|png|webp);base64,([a-zA-Z0-9+/]+={0,2})$/.exec(image);
    if (!match) return res.status(400).json({ message: invalid });
    const bytes = Buffer.from(match[2], 'base64');
    if (bytes.length > maxBytes) return res.status(413).json({ message: 'The photo is too large.' });
    try {
      const input = sharp(bytes, { limitInputPixels: 24000000, failOn: 'warning' });
      const meta = await input.metadata();
      if (meta.format !== match[1] || meta.pages > 1) {
        return res.status(400).json({ message: invalid });
      }
      const imageData = await input
        .rotate()
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 83 })
        .toBuffer();
      req.photo = { imageData, imageVersion: createHash('sha256').update(imageData).digest('hex') };
    } catch {
      return res.status(400).json({ message: invalid });
    }
    next();
  });
}

export function serveFoodPhoto(Model) {
  return async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404);
    try {
      const record = await Model.findById(req.params.id).select('imageData imageVersion');
      if (!record?.imageData?.length) return res.sendStatus(404);
      res.set({
        'Cache-Control': 'private, no-cache',
        'X-Content-Type-Options': 'nosniff',
        ETag: '"' + record.imageVersion + '"',
      });
      res.type('image/webp').send(Buffer.from(record.imageData));
    } catch {
      res.status(500).json({ message: 'Could not load the photo.' });
    }
  };
}

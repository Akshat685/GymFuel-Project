import React, { useRef, useState } from 'react';
import { LuImagePlus, LuUpload, LuUndo2, LuTrash2 } from 'react-icons/lu';
import { useFoodPhoto } from './useFoodPhoto';
import '../../styles/foodPhoto.css';

const formats = ['image/jpeg', 'image/png', 'image/webp'];

async function preparePhoto(file) {
  if (!formats.includes(file.type)) throw new Error('Choose a JPG, PNG or WebP photo.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose a photo under 10 MB.');
  const url = URL.createObjectURL(file);
  try {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    const scale = Math.min(1, 1200 / Math.max(photo.naturalWidth, photo.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.88);
    if (!data.startsWith('data:image/jpeg;base64,') || data.length > 2097152) throw new Error();
    return data;
  } catch {
    throw new Error('Could not read this photo. Try a different or smaller image.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function FoodPhotoField({
  kind,
  record,
  value,
  onChange,
  processing,
  setProcessing,
  busy,
}) {
  const picker = useRef(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const saved = useFoodPhoto(kind, record);
  const original = value === undefined;
  const preview = original ? saved.src : value;
  const hasPhoto = original ? Boolean(record?.imageVersion) : Boolean(value);
  const disabled = busy || processing;
  let hint = 'Drop a JPG, PNG or WebP here · Up to 10 MB';
  if (hasPhoto) hint = 'Shared with this workspace.';
  if (original && saved.failed) hint = 'Photo unavailable. Reopen this form to retry.';
  if (value === null) hint = 'Saving will restore the default artwork.';
  if (value) hint = 'Save to share this photo with the workspace.';
  if (processing) hint = 'Preparing photo…';

  async function choose(files) {
    if (disabled || !files.length) return;
    if (files.length > 1) {
      setError('Choose one photo at a time.');
      return;
    }
    setError('');
    setProcessing(true);
    try {
      onChange(await preparePhoto(files[0]));
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div
      className={'wide photo-field' + (dragging ? ' is-dragging' : '')}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        choose(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        ref={picker}
        hidden
        type="file"
        accept={formats.join(',')}
        aria-label="Food photo"
        disabled={disabled}
        onChange={(event) => {
          const files = Array.from(event.target.files);
          event.target.value = '';
          choose(files);
        }}
      />
      <div className="photo-sample">
        {preview ? (
          <img src={preview} alt="Food photo preview" />
        ) : (
          <LuImagePlus aria-hidden size={25} />
        )}
      </div>
      <div className="photo-info">
        <strong>
          Food photo <span>Optional</span>
        </strong>
        <p role="status" id="food-photo-help">
          {hint}
        </p>
      </div>
      <div className="photo-actions">
        <button
          className="btn outline"
          type="button"
          aria-describedby="food-photo-help"
          disabled={disabled}
          onClick={() => picker.current.click()}
        >
          <LuUpload aria-hidden size={16} />
          {hasPhoto ? 'Replace photo' : 'Upload photo'}
        </button>
        {hasPhoto && (
          <button
            className="icon-btn trash"
            type="button"
            title="Remove photo"
            aria-label="Remove photo"
            disabled={disabled}
            onClick={() => {
              setError('');
              onChange(record?.imageVersion ? null : undefined);
            }}
          >
            <LuTrash2 aria-hidden size={17} />
          </button>
        )}
        {!original && record?.imageVersion && (
          <button
            className="icon-btn"
            type="button"
            title="Undo photo change"
            aria-label="Undo photo change"
            disabled={disabled}
            onClick={() => {
              setError('');
              onChange(undefined);
            }}
          >
            <LuUndo2 aria-hidden size={17} />
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

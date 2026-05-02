'use client';
import { useRef, useState } from 'react';

interface FileUploadProps {
  onFile: (content: string) => void;
  disabled: boolean;
}

export function FileUpload({ onFile, disabled }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file: File) {
    if (!file.name.endsWith('.json') && !file.name.endsWith('.html')) {
      alert('Please upload your watch-history.json or watch-history.html from Google Takeout.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => onFile(e.target!.result as string);
    reader.readAsText(file);
  }

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
      className={[
        'border-2 border-dashed rounded-2xl p-14 text-center transition-colors select-none',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        dragging
          ? 'border-red-400 bg-red-50'
          : 'border-gray-200 hover:border-red-300 hover:bg-gray-50',
      ].join(' ')}
    >
      <div className="text-5xl mb-4">📺</div>
      <p className="text-gray-800 font-semibold text-lg">Drop your watch-history.json or .html here</p>
      <p className="text-gray-400 text-sm mt-1">or click to browse</p>
      <input
        ref={inputRef}
        type="file"
        accept=".json,.html"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
    </div>
  );
}

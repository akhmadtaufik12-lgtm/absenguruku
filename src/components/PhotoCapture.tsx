import React, { useRef, useState } from 'react';
import { Camera, Upload, X, Check, Image as ImageIcon } from 'lucide-react';

interface PhotoCaptureProps {
  onPhotoSelected: (dataUrl: string) => void;
  onPhotoCleared?: () => void;
  initialPhotoUrl?: string;
  label?: string;
  helperText?: string;
}

export const PhotoCapture: React.FC<PhotoCaptureProps> = ({
  onPhotoSelected,
  onPhotoCleared,
  initialPhotoUrl,
  label = 'Foto Dokumentasi / Bukti Kegiatan',
  helperText = 'Format: JPG/PNG, maks 5MB. Bisa ambil dari kamera atau galeri.',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(initialPhotoUrl);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPhotoUrl(result);
      onPhotoSelected(result);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    try {
      setIsCapturing(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.warn('Camera access error:', err);
      alert('Tidak dapat mengakses kamera. Silakan gunakan tombol Unggah Foto.');
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setPhotoUrl(dataUrl);
      onPhotoSelected(dataUrl);
    }
    stopCamera();
  };

  const clearPhoto = () => {
    setPhotoUrl(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onPhotoCleared) onPhotoCleared();
  };

  return (
    <div id="photo-capture-container" className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[#F8F7F4]/80 flex items-center gap-1.5 font-['Space_Grotesk']">
          <ImageIcon className="w-3.5 h-3.5 text-[#E58D64]" />
          {label}
        </label>
        {photoUrl && (
          <span className="text-[10px] font-['Space_Grotesk'] font-bold text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded flex items-center gap-1">
            <Check className="w-3 h-3" /> Terlampir
          </span>
        )}
      </div>

      {isCapturing ? (
        <div className="relative border border-white/20 rounded-[6px] bg-black overflow-hidden aspect-video max-h-60 flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-3 bg-gradient-to-t from-black/80 to-transparent p-2">
            <button
              type="button"
              onClick={capturePhoto}
              className="px-4 py-2 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] text-xs font-['Space_Grotesk'] font-bold rounded shadow-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Camera className="w-4 h-4" /> Ambil Gambar
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-[#F8F7F4] text-xs rounded transition cursor-pointer"
            >
              Batal
            </button>
          </div>
        </div>
      ) : photoUrl ? (
        <div className="relative group border border-white/10 rounded-[6px] overflow-hidden bg-[#141416] max-h-52 flex items-center justify-center">
          <img
            src={photoUrl}
            alt="Bukti Dokumentasi"
            className="w-full max-h-52 object-contain bg-[#111113]"
          />
          <button
            type="button"
            onClick={clearPhoto}
            className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded shadow-md hover:bg-rose-700 transition cursor-pointer"
            title="Hapus Foto"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            id="btn-open-camera"
            onClick={startCamera}
            className="flex flex-col items-center justify-center p-3 border border-dashed border-white/20 rounded-[6px] bg-[#141416] hover:bg-white/5 hover:border-[#E58D64]/50 transition text-[#F8F7F4]/70 hover:text-[#E58D64] text-xs font-medium gap-1.5 cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#E58D64]" />
            <span>Kamera Langsung</span>
          </button>

          <button
            type="button"
            id="btn-upload-file"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-3 border border-dashed border-white/20 rounded-[6px] bg-[#141416] hover:bg-white/5 hover:border-[#E58D64]/50 transition text-[#F8F7F4]/70 hover:text-[#E58D64] text-xs font-medium gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#E58D64]" />
            <span>Pilih Dari Galeri</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}

      <p className="text-[11px] text-[#F8F7F4]/40 font-mono">{helperText}</p>
    </div>
  );
};

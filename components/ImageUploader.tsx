
import React, { useRef } from 'react';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerInput = () => {
    if (!isLoading) fileInputRef.current?.click();
  };

  return (
    <div 
      onClick={triggerInput}
      className={`relative border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center transition-all cursor-pointer group
        ${isLoading ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-300 hover:border-indigo-400 hover:bg-indigo-50'}`}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors
        ${isLoading ? 'bg-slate-200' : 'bg-indigo-100 group-hover:bg-indigo-200'}`}>
        <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-cloud-upload-alt'} text-3xl text-indigo-600`}></i>
      </div>
      
      <h2 className="text-2xl font-bold text-slate-800 mb-2">
        {isLoading ? 'Processing your art...' : 'Upload your sketch'}
      </h2>
      <p className="text-slate-500 text-center max-w-sm">
        Take a photo or upload a drawing to generate your 24-marker color-by-number guide.
      </p>

      {isLoading && (
        <div className="mt-8 space-y-2 w-full max-w-xs">
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 animate-pulse w-3/4"></div>
          </div>
          <p className="text-xs text-indigo-600 font-medium text-center italic">
            "Adding some indigo magic..."
          </p>
        </div>
      )}
    </div>
  );
};

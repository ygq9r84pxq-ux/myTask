import { useRef } from 'react';
import { Upload, X } from 'lucide-react';

interface LogoUploadProps {
    currentLogo: string | null;
    onUpload: (dataUrl: string) => void;
    onRemove: () => void;
    isUploading?: boolean;
}

export function LogoUpload({ currentLogo, onUpload, onRemove, isUploading = false }: LogoUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        // Validate file size (max 500KB for base64 storage)
        if (file.size > 500 * 1024) {
            alert('Image must be under 500KB');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = reader.result as string;
            onUpload(dataUrl);
        };
        reader.readAsDataURL(file);

        // Reset input so same file can be re-selected
        e.target.value = '';
    };

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Logo</label>

            {currentLogo ? (
                <div className="flex items-center gap-4">
                    <img
                        src={currentLogo}
                        alt="Logo"
                        className="w-16 h-16 object-contain rounded-lg border border-gray-200 bg-white p-1"
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-smooth"
                            disabled={isUploading}
                        >
                            Change
                        </button>
                        <button
                            onClick={onRemove}
                            className="px-3 py-1.5 text-sm text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-smooth"
                            disabled={isUploading}
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-primary hover:text-primary transition-smooth w-full justify-center"
                    disabled={isUploading}
                >
                    <Upload className="w-4 h-4" />
                    {isUploading ? 'Uploading...' : 'Upload logo image'}
                </button>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />

            <p className="text-xs text-gray-400">PNG, JPG, or SVG. Max 500KB.</p>
        </div>
    );
}

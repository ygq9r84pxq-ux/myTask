import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LogoUpload } from './LogoUpload';
import { ArrowLeft } from 'lucide-react';

const API_BASE = 'http://localhost:3000/api';

async function getSetting(key: string): Promise<{ key: string; value: string | null } | null> {
    const res = await fetch(`${API_BASE}/settings/${key}`);
    if (res.status === 404) return null;
    return res.json();
}

async function putSetting(key: string, value: string | null): Promise<void> {
    await fetch(`${API_BASE}/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
    });
}

interface SettingsPageProps {
    onBack: () => void;
}

export function SettingsPage({ onBack }: SettingsPageProps) {
    const queryClient = useQueryClient();

    const { data: logoSetting } = useQuery({
        queryKey: ['settings', 'logo'],
        queryFn: () => getSetting('logo'),
    });

    const logoMutation = useMutation({
        mutationFn: (value: string | null) => putSetting('logo', value),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings', 'logo'] });
        },
    });

    const currentLogo = logoSetting?.value || null;

    return (
        <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={onBack}
                    className="p-2 rounded-md hover:bg-gray-100 transition-smooth"
                >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <h2 className="text-xl font-bold">Settings</h2>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
                <div>
                    <h3 className="text-base font-semibold mb-1">Branding</h3>
                    <p className="text-sm text-gray-500 mb-4">Customize the appearance of your myTask workspace.</p>

                    <LogoUpload
                        currentLogo={currentLogo}
                        onUpload={(dataUrl) => logoMutation.mutate(dataUrl)}
                        onRemove={() => logoMutation.mutate(null)}
                        isUploading={logoMutation.isPending}
                    />
                </div>
            </div>
        </div>
    );
}

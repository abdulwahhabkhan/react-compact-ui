import { Head } from '@inertiajs/react';
import { Palette } from 'lucide-react';
import AppearanceTabs from '@/components/appearance-tabs';
import SettingsCard from '@/components/settings-card';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <SettingsCard
                icon={Palette}
                title="Theme"
                description="Choose how the app looks. System follows your device setting."
            >
                <AppearanceTabs />
            </SettingsCard>
        </>
    );
}

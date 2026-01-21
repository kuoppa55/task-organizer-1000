import { useState } from 'react';
import { Modal } from '../common/Modal';
import { GoogleAuthButton } from './GoogleAuthButton';
import { KeywordMapper } from './KeywordMapper';
import { ProjectManager } from './ProjectManager';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type SettingsTab = 'projects' | 'calendar' | 'mappings';

/**
 * Modal for application settings.
 *
 * Contains tabs for Google Calendar connection and keyword mappings.
 *
 * Args:
 *     isOpen: Whether the modal is visible.
 *     onClose: Callback when modal is closed.
 */
export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const [activeTab, setActiveTab] = useState<SettingsTab>('projects');

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Settings">
            {/* Tab navigation */}
            <div className="flex gap-1 mb-4 p-1 bg-amber-100 rounded-lg">
                <TabButton
                    active={activeTab === 'projects'}
                    onClick={() => setActiveTab('projects')}
                >
                    Projects
                </TabButton>
                <TabButton
                    active={activeTab === 'calendar'}
                    onClick={() => setActiveTab('calendar')}
                >
                    Calendar
                </TabButton>
                <TabButton
                    active={activeTab === 'mappings'}
                    onClick={() => setActiveTab('mappings')}
                >
                    Mappings
                </TabButton>
            </div>

            {/* Tab content */}
            {activeTab === 'projects' && <ProjectManager />}

            {activeTab === 'calendar' && (
                <div className="space-y-4">
                    <div>
                        <h4 className="text-sm font-medium text-amber-800 mb-2">
                            Google Calendar Integration
                        </h4>
                        <p className="text-sm text-amber-600 mb-4">
                            Connect your Google Calendar to automatically detect your current
                            time block and suggest matching tasks.
                        </p>
                        <GoogleAuthButton />
                    </div>

                    <div className="pt-4 border-t border-amber-200">
                        <h4 className="text-sm font-medium text-amber-800 mb-2">
                            Sync Settings
                        </h4>
                        <p className="text-sm text-amber-600">
                            Calendar events are automatically synced every 5 minutes.
                            You can also manually refresh using the refresh button in the header.
                        </p>
                    </div>
                </div>
            )}

            {activeTab === 'mappings' && <KeywordMapper />}
        </Modal>
    );
}

interface TabButtonProps {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}

function TabButton({ active, onClick, children }: TabButtonProps) {
    return (
        <button
            onClick={onClick}
            className={`
                flex-1 px-4 py-2 rounded-md text-sm font-medium
                transition-colors
                ${
                    active
                        ? 'bg-white text-amber-900 shadow-sm'
                        : 'text-amber-700 hover:text-amber-900'
                }
            `}
        >
            {children}
        </button>
    );
}

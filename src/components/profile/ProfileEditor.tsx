import { useState, useRef, useCallback } from 'react';
import { Camera, Check, X, Upload } from 'lucide-react';
import { Button, Input, Card } from '../common';
import type { UserProfile } from '../../types';

interface ProfileEditorProps {
  user: UserProfile;
  onSave: (updates: Partial<UserProfile>) => void;
}

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const DISPLAY_NAME_MAX = 50;
const TITLE_MAX = 100;

export function ProfileEditor({ user, onSave }: ProfileEditorProps) {
  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [professionalTitle, setProfessionalTitle] = useState(user.professionalTitle || '');
  const [profilePicture, setProfilePicture] = useState(user.profilePicture || '');
  const [imageInputMode, setImageInputMode] = useState<'url' | 'upload'>('url');
  const [imageUrl, setImageUrl] = useState(user.profilePicture?.startsWith('http') ? user.profilePicture : '');
  const [errors, setErrors] = useState<{ displayName?: string; title?: string; image?: string }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateForm = useCallback(() => {
    const newErrors: typeof errors = {};

    if (!displayName.trim()) {
      newErrors.displayName = 'Display name is required';
    } else if (displayName.length > DISPLAY_NAME_MAX) {
      newErrors.displayName = `Display name must be ${DISPLAY_NAME_MAX} characters or less`;
    }

    if (professionalTitle.length > TITLE_MAX) {
      newErrors.title = `Professional title must be ${TITLE_MAX} characters or less`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [displayName, professionalTitle]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((prev) => ({ ...prev, image: 'Image must be less than 2MB' }));
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, image: 'Please select an image file' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setProfilePicture(base64);
      setErrors((prev) => ({ ...prev, image: undefined }));
    };
    reader.onerror = () => {
      setErrors((prev) => ({ ...prev, image: 'Failed to read image file' }));
    };
    reader.readAsDataURL(file);
  }, []);

  const handleUrlSubmit = useCallback(() => {
    if (imageUrl.trim()) {
      setProfilePicture(imageUrl.trim());
      setErrors((prev) => ({ ...prev, image: undefined }));
    }
  }, [imageUrl]);

  const handleRemoveImage = useCallback(() => {
    setProfilePicture('');
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    setSaveSuccess(false);

    // Simulate a brief save delay for UX feedback
    await new Promise((resolve) => setTimeout(resolve, 300));

    onSave({
      displayName: displayName.trim(),
      professionalTitle: professionalTitle.trim(),
      profilePicture,
    });

    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  }, [validateForm, onSave, displayName, professionalTitle, profilePicture]);

  return (
    <Card className="max-w-2xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Edit Profile</h2>

      {/* Profile Picture Section */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Profile Picture
        </label>
        <div className="flex items-start gap-6">
          {/* Current/Preview Image */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center border-2 border-gray-200">
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={() => setErrors((prev) => ({ ...prev, image: 'Failed to load image' }))}
                />
              ) : (
                <Camera className="w-8 h-8 text-gray-400" />
              )}
            </div>
            {profilePicture && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute -top-1 -right-1 bg-danger text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                aria-label="Remove profile picture"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Image Input Options */}
          <div className="flex-1">
            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => setImageInputMode('url')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  imageInputMode === 'url'
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                URL
              </button>
              <button
                type="button"
                onClick={() => setImageInputMode('upload')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  imageInputMode === 'upload'
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Upload
              </button>
            </div>

            {imageInputMode === 'url' ? (
              <div className="flex gap-2">
                <Input
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleUrlSubmit}
                  disabled={!imageUrl.trim()}
                >
                  Set
                </Button>
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="profile-upload"
                />
                <label
                  htmlFor="profile-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Choose File
                </label>
                <p className="text-xs text-gray-500 mt-2">Max size: 2MB</p>
              </div>
            )}

            {errors.image && (
              <p className="text-sm text-danger mt-2">{errors.image}</p>
            )}
          </div>
        </div>
      </div>

      {/* Display Name */}
      <div className="mb-4">
        <Input
          label="Display Name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          error={errors.displayName}
          maxLength={DISPLAY_NAME_MAX}
          placeholder="Enter your display name"
        />
        <p className="text-xs text-gray-500 mt-1 text-right">
          {displayName.length}/{DISPLAY_NAME_MAX}
        </p>
      </div>

      {/* Professional Title */}
      <div className="mb-6">
        <Input
          label="Professional Title"
          value={professionalTitle}
          onChange={(e) => setProfessionalTitle(e.target.value)}
          error={errors.title}
          maxLength={TITLE_MAX}
          placeholder="e.g., Day Trader, Financial Analyst"
        />
        <p className="text-xs text-gray-500 mt-1 text-right">
          {professionalTitle.length}/{TITLE_MAX}
        </p>
      </div>

      {/* Save Button */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} isLoading={isSaving}>
          Save Changes
        </Button>
        {saveSuccess && (
          <div className="flex items-center gap-1 text-success">
            <Check className="w-5 h-5" />
            <span className="text-sm font-medium">Saved successfully!</span>
          </div>
        )}
      </div>
    </Card>
  );
}

import React, { useState, useEffect } from 'react';
import { CustomerUser } from '../../types';

/**
 * Compresses an uploaded image file to a lightweight square-friendly JPEG data URL
 * so profile photos persist reliably in localStorage and sync quickly.
 */
export const compressProfileImage = (file: File, maxSize = 256): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
};

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text.trim().toLowerCase());
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

interface UserAvatarProps {
  user: Pick<CustomerUser, 'fullName' | 'email' | 'avatarUrl'>;
  className?: string;
  textClassName?: string;
  fallbackClassName?: string;
}

/**
 * Renders the user's uploaded photo if set, otherwise checks for a public email
 * avatar (Gravatar via SHA-256), and gracefully falls back to the initial badge.
 */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  className = 'w-8 h-8 rounded-full',
  textClassName = 'text-xs font-black',
  fallbackClassName = 'bg-gradient-to-tr from-animex-orange-500 to-amber-500 text-white'
}) => {
  const [gravatarUrl, setGravatarUrl] = useState<string>('');
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
    if (user.avatarUrl || !user.email || !window.crypto?.subtle) {
      setGravatarUrl('');
      return;
    }
    let active = true;
    sha256Hex(user.email)
      .then(hash => {
        if (active) {
          setGravatarUrl(`https://www.gravatar.com/avatar/${hash}?s=200&d=404`);
        }
      })
      .catch(() => {
        if (active) setGravatarUrl('');
      });
    return () => {
      active = false;
    };
  }, [user.avatarUrl, user.email]);

  const activeSrc = user.avatarUrl || (!imgFailed ? gravatarUrl : '');

  if (activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={user.fullName}
        onError={() => setImgFailed(true)}
        className={`${className} object-cover shrink-0`}
      />
    );
  }

  return (
    <span className={`${className} ${fallbackClassName} ${textClassName} flex items-center justify-center shrink-0`}>
      {user.fullName?.charAt(0).toUpperCase() || 'U'}
    </span>
  );
};

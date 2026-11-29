import { usePublicData } from '../context/PublicDataContext';

interface PublicPortraitProps {
  src?: string | null;
  alt?: string;
  caption?: string | null;
  className?: string;
}

export function PublicPortrait({
  src,
  alt = 'Imagen representativa de Nexus Web Studio',
  caption,
  className = '',
}: PublicPortraitProps) {
  const { settings } = usePublicData();

  if (!src?.trim()) return null;

  const photoCaption = (caption ?? settings?.authorizedPhotoCaption ?? '').trim();

  return (
    <figure
      className={`surface w-full max-w-[16rem] justify-self-center overflow-hidden p-1.5 md:justify-self-end ${className}`}
    >
      <div className="aspect-[4/5] overflow-hidden rounded-[10px] bg-[var(--bg-elevated)]">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="size-full object-cover object-[center_22%]"
        />
      </div>
      {photoCaption && (
        <figcaption className="px-2 pt-2 text-center font-editorial text-xs italic leading-snug text-[var(--text-muted)]">
          {photoCaption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Parses YouTube, Vimeo, or self-hosted video URLs into safe embed/playback metadata.
 * Intentionally does NOT download or scrape Instagram videos.
 */
export function parseVideoSource(sourceType, videoUrl, customThumbnailUrl = '') {
  const cleanUrl = String(videoUrl || '').trim();

  if (sourceType === 'youtube') {
    const match = cleanUrl.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    const videoId = match ? match[1] : '';
    return {
      embedUrl: videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : cleanUrl,
      thumbnailUrl:
        customThumbnailUrl || (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : ''),
    };
  }

  if (sourceType === 'vimeo') {
    const match = cleanUrl.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    const videoId = match ? match[1] : '';
    return {
      embedUrl: videoId ? `https://player.vimeo.com/video/${videoId}` : cleanUrl,
      thumbnailUrl: customThumbnailUrl || '',
    };
  }

  return {
    embedUrl: cleanUrl,
    thumbnailUrl: customThumbnailUrl || '',
  };
}

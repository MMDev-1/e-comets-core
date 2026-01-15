import { ThemeConfig } from '@/lib/themes';

interface VideoEmbedProps {
  theme: ThemeConfig;
  title?: string;
  videoUrl?: string;
  aspectRatio?: string;
  autoPlay?: boolean;
  muted?: boolean;
}

function getEmbedUrl(url: string, autoPlay: boolean, muted: boolean): string | null {
  if (!url) return null;

  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
  if (youtubeMatch) {
    const params = new URLSearchParams({
      autoplay: autoPlay ? '1' : '0',
      mute: muted ? '1' : '0',
      rel: '0',
    });
    return `https://www.youtube.com/embed/${youtubeMatch[1]}?${params.toString()}`;
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    const params = new URLSearchParams({
      autoplay: autoPlay ? '1' : '0',
      muted: muted ? '1' : '0',
    });
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?${params.toString()}`;
  }

  // Direct video URL
  if (url.match(/\.(mp4|webm|ogg)$/i)) {
    return url;
  }

  return null;
}

function getAspectRatioClass(ratio: string): string {
  switch (ratio) {
    case '4:3': return 'aspect-[4/3]';
    case '1:1': return 'aspect-square';
    case '9:16': return 'aspect-[9/16] max-w-sm mx-auto';
    default: return 'aspect-video';
  }
}

export function VideoEmbed({ theme, title, videoUrl, aspectRatio = '16:9', autoPlay = false, muted = true }: VideoEmbedProps) {
  const embedUrl = videoUrl ? getEmbedUrl(videoUrl, autoPlay, muted) : null;
  const aspectClass = getAspectRatioClass(aspectRatio);
  const isDirectVideo = videoUrl?.match(/\.(mp4|webm|ogg)$/i);

  if (!embedUrl) {
    return (
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto text-center">
          {title && (
            <h2 className="text-2xl md:text-3xl font-bold mb-6" style={{ color: `hsl(${theme.colors.foreground})` }}>
              {title}
            </h2>
          )}
          <div className={`${aspectClass} bg-muted rounded-xl flex items-center justify-center`}>
            <p className="text-muted-foreground">Add a video URL in page builder settings</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {title && (
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center" style={{ color: `hsl(${theme.colors.foreground})` }}>
            {title}
          </h2>
        )}
        <div className={`${aspectClass} rounded-xl overflow-hidden shadow-lg`}>
          {isDirectVideo ? (
            <video
              src={embedUrl}
              autoPlay={autoPlay}
              muted={muted}
              loop
              playsInline
              controls
              className="w-full h-full object-cover"
            />
          ) : (
            <iframe
              src={embedUrl}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={title || 'Video embed'}
            />
          )}
        </div>
      </div>
    </section>
  );
}

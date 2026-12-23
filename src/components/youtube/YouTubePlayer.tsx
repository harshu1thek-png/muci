import { useState } from 'react';
import { X, ExternalLink, Heart } from 'lucide-react';
import { YouTubeService, type YouTubeVideo } from '../../services/YouTubeService';

interface YouTubePlayerProps {
  video: YouTubeVideo | null;
  onClose: () => void;
}

export default function YouTubePlayer({ video, onClose }: YouTubePlayerProps) {
  const [liked, setLiked] = useState(false);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-2xl" />
      <div
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-4xl"
      >
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 w-10 h-10 rounded-full liquid-glass-dock hover:bg-white/25 flex items-center justify-center text-white transition-colors z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="liquid-glass-dock rounded-[28px] overflow-hidden">
          <div className="relative w-full aspect-video bg-black">
            <iframe
              src={YouTubeService.getEmbedUrl(video.id)}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="p-6 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-white truncate">{video.title}</h3>
              <p className="text-sm text-white/70 truncate">{video.channelTitle}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setLiked(!liked)}
                className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    liked ? 'fill-[#FA2D48] text-[#FA2D48]' : 'text-white/70'
                  }`}
                />
              </button>
              <a
                href={YouTubeService.getVideoUrl(video.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-white/75 hover:text-white"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

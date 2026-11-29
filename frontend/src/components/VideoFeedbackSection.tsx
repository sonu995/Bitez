import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { feedbackAPI } from '../services/api';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Star,
  CheckCircle2,
  X,
  Sparkles,
  Quote,
  MapPin,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export interface VideoReview {
  id: string;
  name: string;
  role: string;
  campus: string;
  avatar: string;
  rating: number;
  videoUrl: string;
  poster: string;
  mealType: string;
  highlight: string;
  fullQuote: string;
  duration: string;
}

const VIDEO_REVIEWS: VideoReview[] = [
  {
    id: 'vid-1',
    name: 'Ananya Verma',
    role: '2nd Year B.Tech',
    campus: 'BIT Sindri • Hostel 4',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    videoUrl: '/messoka-video.mp4',
    poster: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=600',
    mealType: 'Monthly mess plan',
    highlight: 'Hostel mess se 10x better & bilkul ghar jaisa!',
    fullQuote: 'Hostel mess ka oily khana kha kar tabiyat kharab ho rahi thi. Bitez ka monthly lunch & dinner pass liya, daily soft rotis aur non-greasy dal milta hai. 10/10 recommend!',
    duration: '0:35'
  },
  {
    id: 'vid-2',
    name: 'Rohan Gupta',
    role: 'JEE Aspirant',
    campus: 'Sector 4 Boys PG',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    videoUrl: '/packing-indian-thali.mp4',
    poster: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=600',
    mealType: 'Express thali delivery',
    highlight: 'Stainless steel packaging me garma-garam khana',
    fullQuote: 'Sabse acchi baat lagti hai inka 3-tier insulated stainless steel tiffin. Khana 2-3 ghante tak piping hot rehta hai aur zero plastic use hota hai.',
    duration: '0:28'
  },
  {
    id: 'vid-3',
    name: 'Vikram Singh',
    role: 'Hostel Resident',
    campus: 'GGPS Campus Hostel',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    videoUrl: '/burger-pizza-fast-food.mp4',
    poster: 'https://images.pexels.com/photos/1639562/pexels-photo-1639562.jpeg?auto=compress&cs=tinysrgb&w=600',
    mealType: 'Late-night instant craving',
    highlight: 'Exam night me 25 min me hot burger & pizza gate delivery!',
    fullQuote: 'Exam days me jab raat ko bhookh lagti hai, Bitez ki instant pizza, burgers aur rolls hostel gate tak 20-25 mins me deliver ho jate hain. Super hot and fresh!',
    duration: '0:42'
  },
  {
    id: 'vid-4',
    name: 'Sneha Kumari',
    role: 'Medical Intern',
    campus: 'BGH Campus Quarters',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    videoUrl: '/food-prep-loop.mp4',
    poster: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=600',
    mealType: 'High-protein fitness plan',
    highlight: 'Skip refund feature se paise kabhi waste nahi hote',
    fullQuote: 'Jab duty shift change hoti hai aur meal nahi lena hota, 1 tap me skip kar deti hoon aur pura paisa Bitez wallet me refund ho jata hai.',
    duration: '0:31'
  },
  {
    id: 'vid-5',
    name: 'Tanvi Joshi',
    role: 'Semester Pass Holder',
    campus: 'BIT Mesra Extension • Block C',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    videoUrl: '/hero-animated-delivery.mp4',
    poster: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=600',
    mealType: 'Pure veg royal feast',
    highlight: 'Sunday royal feasts aur desserts bilkul home jaisa!',
    fullQuote: 'Sunday ka special thali aur rasgulle hostel me ghar ki yaad dila dete hain. Stainless packaging keeps food piping hot.',
    duration: '0:33'
  },
  {
    id: 'vid-6',
    name: 'Devansh Rajput',
    role: 'PG Resident & Aspirant',
    campus: 'Coaching Hub Sector 1',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    videoUrl: '/bitez-food-delivery-animation.mp4',
    poster: 'https://images.pexels.com/photos/674574/pexels-photo-674574.jpeg?auto=compress&cs=tinysrgb&w=600',
    mealType: 'Student pocket pass',
    highlight: 'Affordable tiffin on time — zero hassle daily',
    fullQuote: 'Study hours disturb nahi hote. Daily lunch aur dinner exact time par gate par milta hai with fresh chapatis.',
    duration: '0:29'
  }
];

interface VideoFeedbackSectionProps {
  id?: string;
  className?: string;
}

const VideoFeedbackSection: React.FC<VideoFeedbackSectionProps> = ({
  id = 'video-feedback',
  className = ''
}) => {
  const [videoReviews, setVideoReviews] = useState<VideoReview[]>(VIDEO_REVIEWS);
  const [activeVideoModal, setActiveVideoModal] = useState<VideoReview | null>(null);
  const [mutedStates, setMutedStates] = useState<Record<string, boolean>>({});
  const [playingStates, setPlayingStates] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    feedbackAPI.getVideos()
      .then((data: any) => {
        if (mounted && data?.videos && Array.isArray(data.videos) && data.videos.length > 0) {
          setVideoReviews(data.videos);
        }
      })
      .catch((err: any) => {
        console.warn('Fallback to bundled video reviews:', err);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 15);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 15);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const toggleMute = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentVideo = videoRefs.current[id];
    if (currentVideo) {
      const nextMuted = !currentVideo.muted;
      currentVideo.muted = nextMuted;
      setMutedStates(prev => ({ ...prev, [id]: nextMuted }));
    }
  };

  const togglePlay = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentVideo = videoRefs.current[id];
    if (currentVideo) {
      if (currentVideo.paused) {
        currentVideo.play();
        setPlayingStates(prev => ({ ...prev, [id]: true }));
      } else {
        currentVideo.pause();
        setPlayingStates(prev => ({ ...prev, [id]: false }));
      }
    }
  };

  return (
    <section id={id} className={`relative py-14 sm:py-20 bg-stone-900 text-white overflow-hidden ${className}`}>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header with Left / Right Slider Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-stone-300 text-xs font-semibold mb-3.5 backdrop-blur-md shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
              <span>Student experiences • Verified reviews</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-3 leading-tight">
              Trusted by subscribers <span className="text-amber-400">everywhere</span>
            </h2>
            <p className="text-stone-400 text-sm sm:text-base leading-relaxed max-w-xl">
              Short video feedback from hostellers and PG students on daily meal consistency, stainless steel tiffins, and express delivery.
            </p>
          </div>

          {/* Slider Arrow Controls */}
          <div className="flex items-center gap-2 self-start md:self-end shrink-0">
            <button
              type="button"
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              aria-label="Scroll video feedback left"
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                canScrollLeft
                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold shadow-lg shadow-amber-500/20 active:scale-95 border-amber-500'
                  : 'bg-stone-800/80 border-stone-700 text-stone-500 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              aria-label="Scroll video feedback right"
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                canScrollRight
                  ? 'bg-[#B91C1C] hover:bg-red-600 text-white font-bold shadow-lg shadow-red-900/30 active:scale-95 border-[#B91C1C]'
                  : 'bg-stone-800/80 border-stone-700 text-stone-500 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Cards Scroll Track */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-5 sm:gap-6 overflow-x-auto pb-6 pt-2 px-1 snap-x snap-mandatory scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {videoReviews.map((review) => {
            const isPlaying = playingStates[review.id] ?? true;
            const isMuted = mutedStates[review.id] ?? true;

            return (
              <motion.div
                key={review.id}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 350, damping: 22 }}
                onClick={() => setActiveVideoModal(review)}
                className="w-[260px] sm:w-[290px] lg:w-[310px] shrink-0 snap-start group relative rounded-3xl overflow-hidden bg-stone-800 border-2 border-stone-700/80 shadow-2xl hover:border-amber-400 transition-all duration-300 cursor-pointer flex flex-col justify-between aspect-[9/15] sm:aspect-[9/16]"
              >
                {/* Background Video */}
                <video
                  ref={(el) => { videoRefs.current[review.id] = el; }}
                  src={review.videoUrl}
                  poster={review.poster}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none group-hover:scale-105 transition-transform duration-700"
                />

                {/* Dark Vignette Overlay for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/60 pointer-events-none" />

                {/* Top Strip: Meal Tag + Sound / Play Controls */}
                <div className="relative z-10 p-3.5 sm:p-4 flex items-center justify-between gap-2">
                  <span className="inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-amber-300 border border-white/10 tracking-wide uppercase shadow-sm">
                    {review.mealType}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {/* Play / Pause Toggle Button */}
                    <button
                      type="button"
                      onClick={(e) => togglePlay(review.id, e)}
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
                    </button>

                    {/* Mute / Unmute Button */}
                    <button
                      type="button"
                      onClick={(e) => toggleMute(review.id, e)}
                      aria-label={isMuted ? "Unmute video" : "Mute video"}
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5 text-stone-300" /> : <Volume2 className="w-3.5 h-3.5 text-amber-300" />}
                    </button>
                  </div>
                </div>

                {/* Center: Play Overlay Prompt on Hover */}
                <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-13 h-13 rounded-full bg-[#B91C1C]/90 text-white flex items-center justify-center backdrop-blur-md shadow-2xl ring-4 ring-white/20 scale-90 group-hover:scale-100 transition-transform">
                    <Play className="w-6 h-6 fill-white ml-1" />
                  </div>
                </div>

                {/* Bottom Content Area */}
                <div className="relative z-10 p-4 sm:p-5">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    ))}
                    <span className="text-[11px] font-bold text-amber-300 ml-1">5.0</span>
                  </div>

                  {/* Punchy Highlight Quote */}
                  <p className="text-white font-bold text-sm sm:text-base leading-snug mb-3 line-clamp-2 drop-shadow-md">
                    &ldquo;{review.highlight}&rdquo;
                  </p>

                  {/* Student Profile Info */}
                  <div className="flex items-center gap-2.5 pt-3 border-t border-white/15">
                    <img
                      src={review.avatar}
                      alt={review.name}
                      className="w-9 h-9 rounded-full object-cover border-2 border-amber-400 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-xs sm:text-sm text-white truncate">{review.name}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      </div>
                      <span className="block text-[11px] text-stone-300 truncate">
                        {review.campus}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Swipe Hint */}
        <p className="text-center text-xs text-stone-400 font-semibold sm:hidden mt-3">
          👈 Swipe left/right to watch all video reels 👉
        </p>

        {/* Bottom Trust Stat Bar */}
        <div className="mt-12 p-4 sm:p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-wrap items-center justify-around gap-6 text-center">
          <div>
            <div className="text-2xl sm:text-3xl font-display font-black text-amber-400">4.9 / 5.0</div>
            <div className="text-xs text-stone-400 font-medium">Campus Rating (2,500+ Reviews)</div>
          </div>
          <div className="hidden sm:block w-px h-10 bg-white/10" />
          <div>
            <div className="text-2xl sm:text-3xl font-display font-black text-white">5,000+</div>
            <div className="text-xs text-stone-400 font-medium">Daily Active Students</div>
          </div>
          <div className="hidden sm:block w-px h-10 bg-white/10" />
          <div>
            <div className="text-2xl sm:text-3xl font-display font-black text-emerald-400">100%</div>
            <div className="text-xs text-stone-400 font-medium">Instant Skip Meal Refund</div>
          </div>
          <div className="hidden sm:block w-px h-10 bg-white/10" />
          <div>
            <div className="text-2xl sm:text-3xl font-display font-black text-amber-300">20–25 Min</div>
            <div className="text-xs text-stone-400 font-medium">Hostel Gate Delivery</div>
          </div>
        </div>

      </div>

      {/* Expanded Video Reel Modal */}
      <AnimatePresence>
        {activeVideoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setActiveVideoModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm sm:max-w-md bg-stone-900 rounded-3xl overflow-hidden border border-white/20 shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveVideoModal(null)}
                className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-white/20 transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Video Player with Sound */}
              <div className="relative aspect-[9/16] w-full bg-black">
                <video
                  src={activeVideoModal.videoUrl}
                  poster={activeVideoModal.poster}
                  autoPlay
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Modal Caption Card */}
              <div className="p-5 bg-stone-900 border-t border-stone-800">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={activeVideoModal.avatar}
                    alt={activeVideoModal.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-amber-400"
                  />
                  <div>
                    <h4 className="font-display font-bold text-white text-base flex items-center gap-1.5">
                      <span>{activeVideoModal.name}</span>
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    </h4>
                    <p className="text-xs text-stone-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-red-500" />
                      <span>{activeVideoModal.campus}</span>
                    </p>
                  </div>
                </div>

                <div className="bg-stone-800/80 rounded-2xl p-3.5 border border-white/5">
                  <Quote className="w-4 h-4 text-amber-400 mb-1" />
                  <p className="text-stone-200 text-xs sm:text-sm leading-relaxed italic">
                    &ldquo;{activeVideoModal.fullQuote}&rdquo;
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
};

export default VideoFeedbackSection;

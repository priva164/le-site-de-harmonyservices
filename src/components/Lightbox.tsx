import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LightboxProps {
  isOpen: boolean;
  images: string[];
  initialIndex: number;
  onClose: () => void;
}

const Lightbox = ({ isOpen, images, initialIndex, onClose }: LightboxProps) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const goPrev = () => setCurrentIndex((idx) => (idx === 0 ? images.length - 1 : idx - 1));
  const goNext = () => setCurrentIndex((idx) => (idx === images.length - 1 ? 0 : idx + 1));

  if (!isOpen) return null;

  const currentSrc = images[currentIndex];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        onClick={onClose}
      >
        <button
          onClick={goPrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full text-2xl font-bold transition-all"
        >
          ‹
        </button>
        <div className="max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center">
          {currentSrc.toString().endsWith('.mp4') ? (
            <video
              src={currentSrc}
              controls
              autoPlay
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <img
              src={currentSrc}
              alt={`Lightbox ${currentIndex + 1}`}
              className="max-w-full max-h-full object-contain cursor-zoom-out"
            />
          )}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/70 text-white px-6 py-2 rounded-full text-sm font-medium">
            {currentIndex + 1} / {images.length}
          </div>
          <div className="absolute inset-0 bg-black/15 flex items-center justify-center pointer-events-none z-10">
            <span className="text-8xl font-black text-white/25 drop-shadow-4xl tracking-widest rotate-[-5deg]">HS</span>
          </div>
        </div>
        <button
          onClick={goNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full text-2xl font-bold transition-all"
        >
          ›
        </button>
        <button
          onClick={onClose}
          className="absolute top-6 right-6 bg-red-500 hover:bg-red-600 text-white p-3 rounded-full text-xl font-bold transition-all"
        >
          ×
        </button>
      </motion.div>
    </AnimatePresence>
  );
};

export default Lightbox;


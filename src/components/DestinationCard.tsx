import React, { useState } from 'react';
import { Heart, Share2, Star, ArrowUpRight, MapPin } from 'lucide-react';
import { Destination } from '../types/travel';

interface DestinationCardProps {
  destination: Destination;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onShare: (destination: Destination) => void;
  onViewDetails: (destination: Destination) => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  isFavorite,
  onToggleFavorite,
  onShare,
  onViewDetails
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 8 });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
      }}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
    >
      <div className="relative h-60 overflow-hidden bg-slate-900">
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071827]/80 via-transparent to-black/20" />

        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#071827]/80 text-white backdrop-blur-md">
            {destination.category}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-white/90 text-[#071827] font-semibold">
            {destination.airportCode}
          </span>
        </div>

        <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShare(destination)}
            aria-label={`Share ${destination.name}`}
            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#071827] flex items-center justify-center shadow transition"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(destination.id)}
            aria-label={`Save ${destination.name} to wishlist`}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow transition ${
              isFavorite ? 'bg-[#FF8A45] text-white' : 'bg-white/90 hover:bg-white text-[#071827]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
          <div>
            <div className="flex items-center gap-1 text-xs text-sky-200 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#FF8A45]" />
              <span>{destination.country}</span>
            </div>
            <h3 className="text-lg font-bold tracking-tight leading-snug">{destination.name}</h3>
          </div>
          <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold">
            <Star className="w-3.5 h-3.5 text-[#FF8A45] fill-[#FF8A45]" />
            <span>{destination.rating.toFixed(2)}</span>
            <span className="text-slate-300">({destination.reviews})</span>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{destination.description}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500 font-mono">
            <span className="px-2.5 py-1 rounded-md bg-[#F5F7FA]">{destination.duration}</span>
            <span className="px-2.5 py-1 rounded-md bg-[#F5F7FA]">Flight {destination.flightTime}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-400 block">Starting from</span>
            <span className="text-xl font-extrabold text-[#071827] font-mono">
              ${destination.price.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onViewDetails(destination)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white text-sm font-semibold transition-colors"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

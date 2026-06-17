import { Link } from 'react-router-dom';
import { Award, Clock, Sparkles } from 'lucide-react';
import { StarRating } from './StarRating';
import type { Groomer } from '../../shared/types';

interface GroomerCardProps {
  groomer: Groomer & { matchScore?: number; matchReasons?: string[] };
}

export function GroomerCard({ groomer }: GroomerCardProps) {
  return (
    <Link to={`/groomer/${groomer.id}`} className="card-hover block">
      <div className="relative">
        <img
          src={groomer.avatar}
          alt={groomer.name}
          className="w-full h-48 object-cover"
        />
        {groomer.matchScore && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1 shadow-soft">
            <Sparkles className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-bold text-primary-600">匹配度 {groomer.matchScore}</span>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              {groomer.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={groomer.rating} size="sm" showValue />
              <span className="text-xs text-gray-400">({groomer.reviewCount}条评价)</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-primary-600">
            <Award className="w-4 h-4" />
            <span className="text-sm font-medium">{groomer.experienceYears}年经验</span>
          </div>
        </div>

        {groomer.matchReasons && groomer.matchReasons.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1">
            {groomer.matchReasons.map((reason, index) => (
              <span key={index} className="chip-secondary text-xs">
                {reason}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mb-3">
          {groomer.specialties.slice(0, 4).map((specialty, index) => (
            <span key={index} className="chip-primary text-xs">
              {specialty}
            </span>
          ))}
        </div>

        <p className="text-sm text-gray-500 line-clamp-2">{groomer.bio}</p>

        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="w-4 h-4" />
            <span className="text-sm">约60分钟起</span>
          </div>
          <span className="text-lg font-bold text-primary-500">¥88起</span>
        </div>
      </div>
    </Link>
  );
}

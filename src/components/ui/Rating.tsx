import { Star } from 'lucide-react';
import { cn } from '@/utils';

interface RatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
  onChange?: (value: number) => void;
  className?: string;
}

export function Rating({
  value,
  max = 5,
  size = 'md',
  readOnly = true,
  onChange,
  className,
}: RatingProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const handleClick = (index: number) => {
    if (readOnly || !onChange) return;
    onChange(index + 1);
  };

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }).map((_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => handleClick(index)}
          disabled={readOnly}
          className={cn(
            'transition-colors',
            !readOnly && 'cursor-pointer hover:scale-110',
            readOnly && 'cursor-default'
          )}
        >
          <Star
            className={cn(
              sizes[size],
              index < value
                ? 'text-warning-500 fill-warning-500'
                : 'text-gray-300'
            )}
          />
        </button>
      ))}
    </div>
  );
}

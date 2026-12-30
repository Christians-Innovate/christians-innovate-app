import React from 'react';
import { X } from 'lucide-react';
import { TAG_LABELS } from './TagInputConstants'; // Relative import

/**
 * @interface TagItemProps
 * @property {string} tag - The text content of the tag.
 * @property {boolean} isSelected - True if the tag is currently selected.
 * @property {boolean} [isRemovable] - True if the tag can be removed (e.g., for selected tags).
 * @property {() => void} onClick - Callback function when the tag is clicked.
 * @property {() => void} [onRemove] - Callback function when the tag's remove action is triggered (e.g., via button or keydown).
 * @property {'blue' | 'green'} [variant] - The color scheme for the selected state.
 */
interface TagItemProps {
  tag: string;
  isSelected: boolean;
  isRemovable?: boolean;
  onClick: () => void;
  onRemove?: () => void;
  variant?: 'blue' | 'green';
}

/**
 * @function TagItem
 * @description Renders an individual tag, handling its visual state and interactions.
 * @param {TagItemProps} props - The properties for the TagItem component.
 */
const TagItem: React.FC<TagItemProps> = React.memo(({ tag, isSelected, isRemovable, onClick, onRemove, variant = 'blue' }) => {
  if (!isSelected) {
    return (
      <button
        type="button"
        role="option"
        aria-selected={false}
        aria-label={TAG_LABELS.SELECT_TAG(tag)}
        onClick={onClick}
        className="inline-flex min-h-11 sm:min-h-9 items-center rounded-[10px] bg-accent-wash px-3 text-sm font-semibold hover:bg-rule focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {tag}
      </button>
    );
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      onRemove?.();
    }
  };

  return (
    <span
      className={`inline-flex min-h-11 sm:min-h-9 items-center rounded-[10px] pl-3 text-sm font-semibold text-white ${
        variant === 'green' ? 'bg-success' : 'bg-accent'
      } ${isRemovable ? '' : 'pr-3'}`}
    >
      {tag}
      {isRemovable && (
        <button
          type="button"
          onClick={onRemove}
          onKeyDown={handleKeyDown}
          aria-label={TAG_LABELS.REMOVE_TAG(tag)}
          className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-[10px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </span>
  );
});

TagItem.displayName = 'TagItem';

export default TagItem;

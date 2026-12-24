export const TINTS = {
  blue: 'bg-blue-tint text-blue-ink',
  green: 'bg-green-tint text-green-ink',
  purple: 'bg-purple-tint text-purple-ink',
  yellow: 'bg-yellow-tint text-yellow-ink',
  red: 'bg-red-tint text-red-ink',
};

const CATEGORY_TINTS = { workshop: 'green', seminar: 'blue', talk: 'blue', competition: 'purple', social: 'yellow', other: 'red' };

export const tintOf = (event) => TINTS[CATEGORY_TINTS[event.category] || 'red'];
export const labelOf = (event) => event.category_label || 'Event';

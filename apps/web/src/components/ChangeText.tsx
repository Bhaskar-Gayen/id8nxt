import { formatChange } from '../lib/format';
export function ChangeText({ ratio }: { ratio: number | null }) {
  const change = formatChange(ratio);
  return <span className={'change ' + change.direction}>{change.text}</span>;
}

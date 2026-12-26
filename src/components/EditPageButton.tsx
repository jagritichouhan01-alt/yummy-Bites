import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { PageKey } from '../types';

interface EditPageButtonProps {
  pageKey: PageKey;
  label?: string;
}

export function EditPageButton({ pageKey, label }: EditPageButtonProps) {
  const { canEdit } = useStore();
  if (!canEdit(pageKey)) return null;

  return (
    <Link
      to={`/admin?tab=pages&page=${pageKey}`}
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#F4B41A] text-[#161210] text-xs font-semibold hover:bg-[#ffd052] transition-colors whitespace-nowrap shrink-0"
    >
      <Pencil className="w-3.5 h-3.5" />
      <span>{label || 'Edit Page'}</span>
    </Link>
  );
}

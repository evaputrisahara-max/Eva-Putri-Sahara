import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { KondisiBarang } from '../types/inventory';

interface ConditionTextProps {
  kondisi: KondisiBarang;
}

export function ConditionText({ kondisi }: ConditionTextProps) {
  if (kondisi === 'Baik') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2E6B40] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Baik</span>
      </span>
    );
  }

  if (kondisi === 'Rusak Ringan') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Rusak Ringan</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Rusak Berat</span>
    </span>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Props = {
  from: string;
  to: string;
  setFrom: (value: string) => void;
  setTo: (value: string) => void;
};

export function FilterRiwayat({ from, to, setFrom, setTo }: Props) {
  return (
    <Card>
      <CardContent className="flex flex-col items-stretch gap-3 pt-6 md:flex-row md:items-end">
        <label className="grid w-full gap-1 text-sm text-slate-600 md:w-auto">
          Dari tanggal
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="grid w-full gap-1 text-sm text-slate-600 md:w-auto">
          Sampai tanggal
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
        <Button
          type="button"
          className="w-full md:w-auto"
          variant="outline"
          disabled={!from && !to}
          onClick={() => { setFrom(""); setTo(""); }}
        >
          Hapus filter
        </Button>
      </CardContent>
    </Card>
  );
}

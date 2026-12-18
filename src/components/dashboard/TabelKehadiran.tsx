"use client";

import { AlertCircle, Clock, LoaderCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileKehadiranCards } from "@/components/dashboard/MobileKehadiranCards";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/dashboard/table";
import type { KehadiranItem } from "@/components/dashboard/useKehadiran";

type TabelKehadiranProps = {
  items: KehadiranItem[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
};

export function TabelKehadiran({
  items, isLoading, errorMessage, onRetry,
}: TabelKehadiranProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
        <LoaderCircle className="size-6 animate-spin text-indigo-700" />
        <p className="text-sm">Memuat daftar kehadiran hari ini...</p>
      </div>
    );
  }
  if (errorMessage) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <div className="flex size-10 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle className="size-5" />
        </div>
        <p className="max-w-md text-sm text-slate-700">{errorMessage}</p>
        <Button
          variant="outline"
          className="border-indigo-200 text-indigo-800 hover:bg-indigo-50"
          onClick={onRetry}
          type="button"
        >
          Coba Lagi
        </Button>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
          <Users className="size-5" />
        </div>
        <p className="text-sm font-medium text-slate-800">
          Belum ada siswa yang tercatat hadir hari ini.
        </p>
        <p className="text-xs text-slate-500">
          Data akan muncul setelah siswa melakukan check-in di kiosk.
        </p>
      </div>
    );
  }
  return (
    <>
      <div className="space-y-3 p-3 md:hidden"><MobileKehadiranCards items={items} /></div>
      <div className="hidden md:block">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow className="hover:bg-slate-50/80">
              <TableHead>Nama Siswa</TableHead><TableHead>NIS</TableHead>
              <TableHead className="text-right">Jam Kehadiran</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium text-slate-900">{item.namaSiswa}</TableCell>
              <TableCell className="font-mono text-xs text-slate-600">{item.nis}</TableCell>
              <TableCell className="text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800">
                  <Clock className="size-3.5 text-indigo-700" />{item.jamKehadiran}
                </span>
              </TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </div>
    </>
  );
}

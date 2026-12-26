// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Equipment } from "../types";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import { USER_ID } from "../user";
import "./EquipmentRow.css";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const queryClient = useQueryClient();
  const isAvailable = item.status === "available";
  const statusText = isAvailable ? "ว่าง" : `${item.borrowedBy}ยืม`;

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["items"] });

  const borrowMut = useMutation({
    mutationFn: () => borrowRequest(item.id, USER_ID),
    onSuccess: invalidate,
  });

  const returnMut = useMutation({
    mutationFn: () => returnRequest(item.id),
    onSuccess: invalidate,
  });

  const removeMut = useMutation({
    mutationFn: () => removeRequest(item.id),
    onSuccess: invalidate,
  });

  const busy = borrowMut.isPending || returnMut.isPending || removeMut.isPending;
  const activeError = borrowMut.error ?? returnMut.error ?? removeMut.error;

  return (
    <li className={isAvailable ? "row free" : "row busy"}>
      <span>
        {item.name} · {statusText}
      </span>

      {isAvailable ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => borrowMut.mutate()}
        >
          ยืม
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => returnMut.mutate()}
        >
          คืน
        </button>
      )}

      <button type="button" disabled={busy} onClick={() => removeMut.mutate()}>
        ลบ
      </button>

      {activeError && (
        <p role="alert">
          {activeError instanceof Error
            ? activeError.message
            : "เกิดข้อผิดพลาด"}
        </p>
      )}
    </li>
  );
}
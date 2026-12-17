'use client';

import { useState } from 'react';
import { Button } from '@zaemoru/react';
import { X } from 'lucide-react';
import {
  buildLocationPayload,
  isLocationChanged,
  locationPlaceOptions,
  useUpdateMemberLocation,
} from '@/entities/member';
import { Select } from '@/shared/ui/Select';

interface LocationDialogProps {
  open: boolean;
  onClose: () => void;
  memberId: string;
  viewerRole: string | null;
  currentPlaceId?: number;
}

export function LocationDialog({
  open,
  onClose,
  memberId,
  viewerRole,
  currentPlaceId,
}: LocationDialogProps) {
  const [dongName, setDongName] = useState('');
  const [placeId, setPlaceId] = useState<string | undefined>(
    currentPlaceId ? String(currentPlaceId) : undefined,
  );
  const mutation = useUpdateMemberLocation();

  if (!open) return null;

  const options = locationPlaceOptions(viewerRole, currentPlaceId);
  const payload = buildLocationPayload(
    { placeId: currentPlaceId },
    { dongName, placeId },
  );
  const changed = isLocationChanged(payload);

  const handleSubmit = () => {
    if (!changed) return;
    mutation.mutate({ memberId, payload }, { onSuccess: () => onClose() });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-titleSmall text-gray-900">동·지점 수정</h2>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="-mr-1 -mt-1 rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
        <p className="mt-1 text-body5 text-gray-600">
          바꾸고 싶은 항목만 입력해주세요. 바뀐 값만 저장돼요.
        </p>

        <div className="mt-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-body5 font-medium text-gray-800">동</span>
            <input
              type="text"
              value={dongName}
              onChange={(e) => setDongName(e.target.value)}
              placeholder="예: 월곡동 (바꾸지 않으려면 비워두세요)"
              className="h-11 rounded-xl border border-gray-200 bg-white px-3 text-body4 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-main-500"
            />
          </label>
          <Select
            label="지점"
            value={placeId}
            onChange={setPlaceId}
            options={options}
            placeholder="지점 선택"
            disabled={options.length === 0}
          />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="secondary"
            size="medium"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            취소
          </Button>
          <Button
            variant="primary"
            size="medium"
            onClick={handleSubmit}
            loading={mutation.isPending}
            disabled={mutation.isPending || !changed}
          >
            저장
          </Button>
        </div>
      </div>
    </div>
  );
}

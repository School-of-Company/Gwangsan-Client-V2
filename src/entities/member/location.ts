import { isSamePlace, PLACES, placeOptions } from '@/shared/constants/place';
import type { MemberLocationPayload } from './api';

// 상세 응답에는 placeId가 없고 placeName만 와요. 이름으로 확정된 지점 id를 찾아요.
export const resolvePlaceId = (member: {
  placeId?: number | null;
  placeName?: string | null;
}): number | undefined => {
  if (member.placeId) return member.placeId;
  const found = Object.entries(PLACES).find(([, name]) =>
    isSamePlace(name, member.placeName),
  );
  return found ? Number(found[0]) : undefined;
};

// 사무국은 본부 아래 모든 지점, 코디네이터는 자기 지점(= 대상 회원의 현재 지점)만 고를 수 있어요.
export const locationPlaceOptions = (
  viewerRole: string | null | undefined,
  currentPlaceId?: number,
) => {
  if (viewerRole === 'ROLE_HEAD_ADMIN') return placeOptions;
  if (viewerRole === 'ROLE_PLACE_ADMIN' && currentPlaceId) {
    return placeOptions.filter((o) => o.value === String(currentPlaceId));
  }
  return [];
};

export const buildLocationPayload = (
  current: { placeId?: number },
  input: { dongName: string; placeId?: string },
): MemberLocationPayload => {
  const payload: MemberLocationPayload = {};
  const dongName = input.dongName.trim();
  if (dongName) payload.dongName = dongName;
  if (input.placeId && Number(input.placeId) !== current.placeId) {
    payload.placeId = Number(input.placeId);
  }
  return payload;
};

export const isLocationChanged = (payload: MemberLocationPayload): boolean =>
  payload.dongName !== undefined || payload.placeId !== undefined;

export const locationErrorMessage = (status?: number): string => {
  switch (status) {
    case 400:
      return '수정할 동 또는 지점을 입력해주세요.';
    case 403:
      return '이 회원이나 선택한 지점을 수정할 권한이 없어요.';
    case 404:
      return '존재하지 않는 동, 지점 또는 회원이에요.';
    default:
      return '동·지점 수정에 실패했어요.';
  }
};

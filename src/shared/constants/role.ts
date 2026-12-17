export const MEMBER_ROLES = [
  'ROLE_USER',
  'ROLE_PLACE_ADMIN',
  'ROLE_HEAD_ADMIN',
] as const;

export type MemberRole = (typeof MEMBER_ROLES)[number];

export const MEMBER_ROLE_KOR: Record<MemberRole, string> = {
  ROLE_USER: '일반 회원',
  ROLE_PLACE_ADMIN: '코디네이터',
  ROLE_HEAD_ADMIN: '사무국',
};

export const memberRoleOptions = MEMBER_ROLES.map((value) => ({
  value,
  label: MEMBER_ROLE_KOR[value],
}));

// 역할 변경은 사무국만 할 수 있어요. 코디네이터에게는 UI를 보여주지 않아요.
export const canChangeMemberRole = (viewerRole?: string | null): boolean =>
  viewerRole === 'ROLE_HEAD_ADMIN';

// 코디네이터로 지정할 때는 담당 지점이 반드시 필요해요.
export const isRoleChangeSubmittable = (
  role: MemberRole,
  placeId?: string,
): boolean => role !== 'ROLE_PLACE_ADMIN' || !!placeId;

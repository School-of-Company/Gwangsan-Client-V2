import { canChangeMemberRole, isRoleChangeSubmittable } from './role';

describe('canChangeMemberRole', () => {
  it('allows only the head office admin', () => {
    expect(canChangeMemberRole('ROLE_HEAD_ADMIN')).toBe(true);
    expect(canChangeMemberRole('ROLE_PLACE_ADMIN')).toBe(false);
    expect(canChangeMemberRole('ROLE_USER')).toBe(false);
    expect(canChangeMemberRole(null)).toBe(false);
    expect(canChangeMemberRole(undefined)).toBe(false);
  });
});

describe('isRoleChangeSubmittable', () => {
  it('requires a place when assigning a coordinator', () => {
    expect(isRoleChangeSubmittable('ROLE_PLACE_ADMIN')).toBe(false);
    expect(isRoleChangeSubmittable('ROLE_PLACE_ADMIN', '')).toBe(false);
    expect(isRoleChangeSubmittable('ROLE_PLACE_ADMIN', '1')).toBe(true);
  });

  it('does not require a place for other roles', () => {
    expect(isRoleChangeSubmittable('ROLE_USER')).toBe(true);
    expect(isRoleChangeSubmittable('ROLE_HEAD_ADMIN')).toBe(true);
  });
});

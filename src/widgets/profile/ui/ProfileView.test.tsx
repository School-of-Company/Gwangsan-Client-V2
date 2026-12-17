import { fireEvent, render, screen } from '@testing-library/react';
import { ProfileView } from './ProfileView';
import { getRole } from '@/shared/lib/auth';

jest.mock('@zaemoru/react', () => ({
  Button: ({
    children,
    onClick,
    disabled,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));
jest.mock('@/shared/lib/auth', () => ({ getRole: jest.fn() }));
jest.mock('@/shared/ui/BackHeader', () => ({ BackHeader: () => null }));
jest.mock('@/entities/member', () => ({
  useMember: () => ({
    isLoading: false,
    isError: false,
    data: {
      memberId: '7',
      nickname: '닉네임',
      name: '홍길동',
      phoneNumber: '01012345678',
      role: 'ROLE_USER',
      status: 'ACTIVE',
      joinedAt: '2026-01-01T00:00:00',
      gwangsan: 10,
    },
  }),
  useChangeMemberRole: () => ({ mutate: jest.fn(), isPending: false }),
  useChangeMemberStatus: () => ({ mutate: jest.fn(), isPending: false }),
}));

const mockedGetRole = getRole as jest.Mock;

describe('ProfileView 역할 변경 노출', () => {
  it('사무국에게는 역할 변경 버튼이 보이고 다이얼로그가 열려요', () => {
    mockedGetRole.mockReturnValue('ROLE_HEAD_ADMIN');
    render(<ProfileView memberId="7" />);

    fireEvent.click(screen.getByRole('button', { name: '역할 변경' }));
    expect(screen.getByText('변경할 역할을 선택해주세요.')).toBeInTheDocument();
  });

  it('코디네이터에게는 역할 변경 버튼이 보이지 않아요', () => {
    mockedGetRole.mockReturnValue('ROLE_PLACE_ADMIN');
    render(<ProfileView memberId="7" />);

    expect(screen.queryByRole('button', { name: '역할 변경' })).toBeNull();
    expect(screen.getByRole('button', { name: '상태 변경' })).toBeInTheDocument();
  });

  it('역할 정보가 없으면 보이지 않아요', () => {
    mockedGetRole.mockReturnValue(undefined);
    render(<ProfileView memberId="7" />);

    expect(screen.queryByRole('button', { name: '역할 변경' })).toBeNull();
  });

  it('코디네이터로 지정할 때 지점을 고르기 전에는 변경 버튼이 비활성이에요', () => {
    mockedGetRole.mockReturnValue('ROLE_HEAD_ADMIN');
    render(<ProfileView memberId="7" />);

    fireEvent.click(screen.getByRole('button', { name: '역할 변경' }));
    fireEvent.click(screen.getByRole('button', { name: '코디네이터' }));

    expect(screen.getByText('지점 선택 (필수)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '변경' })).toBeDisabled();
  });
});

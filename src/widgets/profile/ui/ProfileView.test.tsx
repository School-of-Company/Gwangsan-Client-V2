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
const mockLocationMutate = jest.fn();

jest.mock('@/entities/member', () => ({
  ...jest.requireActual('@/entities/member/location'),
  useUpdateMemberLocation: () => ({
    mutate: mockLocationMutate,
    isPending: false,
  }),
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
      placeName: '수완지점',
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

describe('ProfileView 동·지점 수정', () => {
  beforeEach(() => mockLocationMutate.mockReset());

  it.each(['ROLE_HEAD_ADMIN', 'ROLE_PLACE_ADMIN'])(
    '%s 에게 동·지점 수정 버튼이 보여요',
    (role) => {
      mockedGetRole.mockReturnValue(role);
      render(<ProfileView memberId="7" />);

      expect(
        screen.getByRole('button', { name: '동·지점 수정' }),
      ).toBeInTheDocument();
    },
  );

  it('일반 회원 역할이면 버튼이 보이지 않아요', () => {
    mockedGetRole.mockReturnValue('ROLE_USER');
    render(<ProfileView memberId="7" />);

    expect(screen.queryByRole('button', { name: '동·지점 수정' })).toBeNull();
  });

  it('바꾼 값이 없으면 저장 버튼이 비활성이에요', () => {
    mockedGetRole.mockReturnValue('ROLE_HEAD_ADMIN');
    render(<ProfileView memberId="7" />);

    fireEvent.click(screen.getByRole('button', { name: '동·지점 수정' }));

    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
  });

  it('동만 바꾸면 동만 전송해요', () => {
    mockedGetRole.mockReturnValue('ROLE_HEAD_ADMIN');
    render(<ProfileView memberId="7" />);

    fireEvent.click(screen.getByRole('button', { name: '동·지점 수정' }));
    fireEvent.change(screen.getByPlaceholderText(/월곡동/), {
      target: { value: ' 월곡동 ' },
    });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(mockLocationMutate).toHaveBeenCalledTimes(1);
    expect(mockLocationMutate.mock.calls[0][0]).toEqual({
      memberId: '7',
      payload: { dongName: '월곡동' },
    });
  });

  it('코디네이터는 자기 지점(회원의 현재 지점)만 고를 수 있어요', () => {
    mockedGetRole.mockReturnValue('ROLE_PLACE_ADMIN');
    render(<ProfileView memberId="7" />);

    fireEvent.click(screen.getByRole('button', { name: '동·지점 수정' }));
    fireEvent.click(screen.getByLabelText('지점'));

    expect(
      screen.getAllByRole('option').map((o) => o.textContent),
    ).toEqual(['수완지점']);
  });

  it('사무국은 본부 아래 모든 지점을 고를 수 있고 지점만 바꾸면 지점만 전송해요', () => {
    mockedGetRole.mockReturnValue('ROLE_HEAD_ADMIN');
    render(<ProfileView memberId="7" />);

    fireEvent.click(screen.getByRole('button', { name: '동·지점 수정' }));
    fireEvent.click(screen.getByLabelText('지점'));
    fireEvent.click(screen.getByRole('option', { name: '신창지점' }));
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(mockLocationMutate.mock.calls[0][0]).toEqual({
      memberId: '7',
      payload: { placeId: 4 },
    });
  });
});

import {
  buildLocationPayload,
  isLocationChanged,
  locationErrorMessage,
  locationPlaceOptions,
  resolvePlaceId,
} from './location';

describe('resolvePlaceId', () => {
  it('prefers placeId and falls back to the normalized place name', () => {
    expect(resolvePlaceId({ placeId: 2, placeName: '수완지점' })).toBe(2);
    expect(resolvePlaceId({ placeName: '신창동' })).toBe(4);
    expect(resolvePlaceId({ placeName: '수완지점' })).toBe(1);
    expect(resolvePlaceId({ placeName: '없는지점' })).toBeUndefined();
    expect(resolvePlaceId({ placeName: null })).toBeUndefined();
  });
});

describe('locationPlaceOptions', () => {
  it('gives the head office every place under it', () => {
    expect(locationPlaceOptions('ROLE_HEAD_ADMIN', 1).map((o) => o.value)).toEqual(
      ['1', '2', '4'],
    );
  });

  it('limits a coordinator to the member current place', () => {
    expect(locationPlaceOptions('ROLE_PLACE_ADMIN', 2).map((o) => o.value)).toEqual(
      ['2'],
    );
    expect(locationPlaceOptions('ROLE_PLACE_ADMIN')).toEqual([]);
  });

  it('offers nothing to other roles', () => {
    expect(locationPlaceOptions('ROLE_USER', 1)).toEqual([]);
    expect(locationPlaceOptions(null, 1)).toEqual([]);
  });
});

describe('buildLocationPayload', () => {
  it('sends only the dong when only the dong changed', () => {
    expect(
      buildLocationPayload({ placeId: 1 }, { dongName: ' 월곡동 ', placeId: '1' }),
    ).toEqual({ dongName: '월곡동' });
  });

  it('sends only the place when only the place changed', () => {
    expect(
      buildLocationPayload({ placeId: 1 }, { dongName: '', placeId: '4' }),
    ).toEqual({ placeId: 4 });
  });

  it('sends both when both changed', () => {
    expect(
      buildLocationPayload({ placeId: 1 }, { dongName: '월곡동', placeId: '2' }),
    ).toEqual({ dongName: '월곡동', placeId: 2 });
  });

  it('sends nothing when nothing changed', () => {
    const payload = buildLocationPayload(
      { placeId: 1 },
      { dongName: '  ', placeId: '1' },
    );
    expect(payload).toEqual({});
    expect(isLocationChanged(payload)).toBe(false);
  });

  it('treats an unknown current place as changed once one is picked', () => {
    expect(buildLocationPayload({}, { dongName: '', placeId: '2' })).toEqual({
      placeId: 2,
    });
  });
});

describe('locationErrorMessage', () => {
  it('maps 400, 403 and 404 to specific messages', () => {
    expect(locationErrorMessage(400)).toContain('입력');
    expect(locationErrorMessage(403)).toContain('권한');
    expect(locationErrorMessage(404)).toContain('존재하지 않는');
    expect(locationErrorMessage(500)).toBe('동·지점 수정에 실패했어요.');
    expect(locationErrorMessage()).toBe('동·지점 수정에 실패했어요.');
  });
});

import { ItemType } from '../../game/equipment/item';

export const NAMES_BY_TYPE: Record<ItemType, string[]> = {
  weapon: ['녹슨 검', '강철 검', '대검', '단검', '서리 검', '용아검'],
  armor: ['가죽 갑옷', '사슬 갑옷', '판금 갑옷', '미스릴 흉갑', '용비늘 갑옷'],
  accessory: ['은 반지', '마력의 부적', '수정 목걸이', '용의 정수', '바람의 인장'],
  boots: ['가죽 부츠', '신속의 부츠', '그림자 신발', '바람의 신발', '용혈 부츠'],
};

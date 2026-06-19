/* ==========================================================================
   대한민국 건축 관련 법령 데이터베이스 (Korean Building Law Database)
   각 조항은 condition() 함수로 적용 여부를 동적 판단합니다.
   
   params 구조: { usage, shape, floors, area, budget, structure, priority }
   usage: 'apartment'|'school'|'hospital'|'office'|'commercial'|'gym'
   structure: 'rc'|'steel'|'src'|'clt'
   floors: number (1~50)
   area: number (㎡)
   ========================================================================== */

window.LAW_DB = [

  /* ══════════════════════════════════════════════════════════════════════════
     ① 건축법 (建築法) + 건축법 시행령 + 건축법 시행규칙
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'BA-001',
    law: '건축법',
    article: '제49조 · 시행령 제34조',
    title: '직통계단 설치 의무',
    category: '피난·방화',
    severity: 'mandatory',
    description: '거실의 각 부분에서 직통계단까지의 보행거리 기준 및 직통계단 수 기준을 규정합니다.',
    condition: (p) => p.floors >= 2,
    requirement: (p) => {
      if (p.usage === 'hospital') return '병원: 보행거리 50m 이하, 직통계단 2개소 이상 필수';
      if (p.floors >= 16) return '16층 이상: 피난 계단 또는 특별피난계단 설치, 보행거리 40m 이하';
      if (p.area > 1000) return '연면적 1,000㎡ 초과: 직통계단 2개소 이상, 보행거리 30m 이하';
      return '직통계단 1개소 이상, 보행거리 30m 이하';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡ / ${p.usage === 'hospital' ? '병원' : '일반'}`,
    status: (p) => {
      if (p.usage === 'hospital' && p.floors >= 2) return 'warning';
      if (p.floors >= 16) return 'warning';
      if (p.area > 1000) return 'warning';
      return 'ok';
    },
    detailNote: '보행거리 초과 시 스프링클러 설치로 완화 가능(×1.5 적용). 무인 자동창고 등 일부 용도 제외.'
  },

  {
    id: 'BA-002',
    law: '건축법 시행령',
    article: '제35조',
    title: '피난계단 및 특별피난계단 설치',
    category: '피난·방화',
    severity: 'mandatory',
    description: '5층 이상 또는 지하 2층 이하에 피난계단 또는 특별피난계단 설치 의무.',
    condition: (p) => p.floors >= 5,
    requirement: (p) => {
      if (p.floors >= 16) return '16층 이상: 특별피난계단 설치 필수 (부속실 + 방화문)';
      return '5~15층: 피난계단 또는 특별피난계단 설치';
    },
    checkValue: (p) => `${p.floors}층 건물`,
    status: (p) => {
      if (p.floors >= 16) return 'warning';
      if (p.floors >= 5) return 'warning';
      return 'ok';
    },
    detailNote: '특별피난계단은 부속실(전실)을 두거나 발코니를 통해서 계단으로 통하는 구조이어야 합니다.'
  },

  {
    id: 'BA-003',
    law: '건축법 시행령',
    article: '제46조',
    title: '방화구획 설치 기준',
    category: '피난·방화',
    severity: 'mandatory',
    description: '주요구조부가 내화구조인 건축물의 방화구획 설치 의무.',
    condition: (p) => p.area > 1000 || p.floors >= 3,
    requirement: (p) => {
      if (p.floors >= 11) return '11층 이상: 100㎡(스프링클러 시 200㎡)마다 방화구획';
      if (p.area > 3000) return '연면적 3,000㎡ 초과: 1,000㎡마다 방화구획';
      return '1,000㎡마다 방화구획 (스프링클러 시 3,000㎡)';
    },
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ / ${p.floors}층`,
    status: (p) => {
      if (p.area > 3000 || p.floors >= 11) return 'warning';
      if (p.area > 1000) return 'warning';
      return 'ok';
    },
    detailNote: '방화구획은 내화구조 바닥·벽 + 갑종방화문으로 구성. 스프링클러 설치 시 구획 면적 3배 완화 가능.'
  },

  {
    id: 'BA-004',
    law: '건축법 시행령',
    article: '제56조',
    title: '내화구조 적용 대상',
    category: '내화구조',
    severity: 'mandatory',
    description: '주요구조부를 내화구조로 하여야 하는 건축물 기준.',
    condition: (p) => p.floors >= 3 || p.area >= 1000 || ['hospital', 'school', 'commercial'].includes(p.usage),
    requirement: (p) => {
      const reasons = [];
      if (p.floors >= 3) reasons.push('3층 이상');
      if (p.area >= 1000) reasons.push('연면적 1,000㎡ 이상');
      if (['hospital', 'school'].includes(p.usage)) reasons.push(`${p.usage === 'hospital' ? '병원' : '학교'} 용도`);
      return `내화구조 필수 적용 (사유: ${reasons.join(', ')})`;
    },
    checkValue: (p) => {
      const str = { rc: 'RC — 콘크리트 내화 내재', steel: '철골 — 내화피복 별도 시공 필요', src: 'SRC — 복합 내화', clt: 'CLT — 난연처리 필요' };
      return str[p.structure];
    },
    status: (p) => {
      if (p.structure === 'steel' && (p.floors >= 3 || p.area >= 1000)) return 'warning';
      if (p.structure === 'clt' && (p.floors >= 3 || p.area >= 1000)) return 'warning';
      return 'ok';
    },
    detailNote: '철골구조는 내화피복(뿜칠·성형·도장) 별도 시공 필수. CLT는 대단면 목재 활용 시 일부 면제 가능하나 난연 설계 검토 필요.'
  },

  {
    id: 'BA-005',
    law: '건축법 시행령',
    article: '제61조',
    title: '건축물 마감재료 불연·준불연 기준',
    category: '내화구조',
    severity: 'mandatory',
    description: '용도 및 규모에 따른 마감재료 불연 또는 준불연 적용 의무.',
    condition: (p) => p.floors >= 6 || p.area >= 2000 || ['hospital', 'school', 'commercial'].includes(p.usage),
    requirement: (p) => {
      if (p.floors >= 6 || p.area >= 5000) return '6층 이상 또는 연면적 5,000㎡ 이상: 내·외부 마감 불연재료';
      return '내부 마감 준불연 이상, 외부 마감 불연재료';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => {
      if (p.floors >= 6 || p.area >= 5000) return 'warning';
      return 'ok';
    },
    detailNote: '외단열시스템(EIFS) 사용 시 불연 마감재 적용 필수. 실내 마감재는 바닥재 제외 준불연 이상 적용.'
  },

  {
    id: 'BA-006',
    law: '건축법',
    article: '제50조',
    title: '건축물 높이 제한 — 일조권 확보',
    category: '건축기준',
    severity: 'mandatory',
    description: '인접 대지 경계선으로부터 건축물 높이 제한 기준.',
    condition: (p) => ['apartment'].includes(p.usage) || p.floors >= 10,
    requirement: (p) => {
      if (p.usage === 'apartment') return '공동주택: 인접 대지 경계선 이격거리 = 건물 높이 × 0.5 이상 (일조 확보)';
      return '일반건축물: 채광창으로부터 각도 기준 준수 (정북방향 인접 대지 고려)';
    },
    checkValue: (p) => `${p.usage === 'apartment' ? '공동주택' : '일반건축물'} / ${p.floors}층 (약 ${p.floors * 3.3}m)`,
    status: (p) => {
      if (p.usage === 'apartment' && p.floors >= 15) return 'warning';
      if (p.usage === 'apartment') return 'warning';
      return 'ok';
    },
    detailNote: '주거지역 내 공동주택 일조권 사선 제한은 실제 대지 위치(북향 경계거리)에 따라 달라지므로 배치 계획 단계에서 정밀 검토 필요.'
  },

  {
    id: 'BA-007',
    law: '건축법 시행령',
    article: '제119조',
    title: '건폐율·용적률 기준',
    category: '건축기준',
    severity: 'mandatory',
    description: '용도지역별 건폐율 및 용적률 최대 한도.',
    condition: (p) => true,
    requirement: (p) => {
      const rate = {
        apartment: '주거지역 건폐율 60% 이하 / 용적률 최대 300% (2종일반주거)',
        school: '교육시설: 건폐율 60% 이하 / 용적률 200% 기준',
        hospital: '의료시설: 건폐율 60% / 용적률 300% (상업지역 배치 시 최대 800%)',
        office: '업무시설: 일반상업 기준 건폐율 60%, 용적률 500~800%',
        commercial: '판매시설: 상업지역 건폐율 80% 이하, 용적률 최대 1,000%',
        gym: '운동시설: 건폐율 60% 이하, 용적률 200%'
      };
      return rate[p.usage] || '용도지역 확인 후 적용';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡ / ${p.floors}층`,
    status: (p) => 'info',
    detailNote: '건폐율·용적률은 실제 대지 면적 및 지정 용도지역에 따라 결정됩니다. 현 시스템에서는 대지 면적 미입력으로 Info로 표시됩니다.'
  },

  {
    id: 'BA-008',
    law: '건축법',
    article: '제64조',
    title: '승용 엘리베이터 설치 의무',
    category: '설비기준',
    severity: 'mandatory',
    description: '6층 이상 건축물의 엘리베이터 설치 의무.',
    condition: (p) => p.floors >= 6,
    requirement: (p) => {
      if (p.floors >= 10) return `엘리베이터 대수: 연면적 기준 산정 (3,000㎡당 1대 추가). 비상용 엘리베이터 별도 설치 (높이 31m 초과 시)`;
      return '6층 이상: 승용 엘리베이터 1대 이상 설치';
    },
    checkValue: (p) => `${p.floors}층 (높이 약 ${(p.floors * 3.3).toFixed(0)}m)`,
    status: (p) => {
      if (p.floors >= 10) return 'warning';
      return 'ok';
    },
    detailNote: '높이 31m 초과 시 비상용 승강기 추가 설치 필수. 장애인용 엘리베이터도 별도 기준(편의증진법)에 따라 설치해야 합니다.'
  },

  {
    id: 'BA-009',
    law: '건축법 시행령',
    article: '제40조',
    title: '옥상광장 또는 2층 이상의 노대 설치',
    category: '피난·방화',
    severity: 'mandatory',
    description: '5층 이상인 층의 옥상광장 또는 피난 공간 설치 의무.',
    condition: (p) => p.floors >= 5,
    requirement: (p) => '5층 이상 층에 옥상광장 설치. 옥상광장 주위에 높이 1.2m 이상의 난간 설치 필수.',
    checkValue: (p) => `${p.floors}층 건물`,
    status: (p) => p.floors >= 5 ? 'warning' : 'ok',
    detailNote: '헬리포트(헬리콥터 착륙장) 설치 시 옥상광장 대체 가능. 연면적 1만㎡ 이상 업무·판매시설은 헬리포트 필수.'
  },

  {
    id: 'BA-010',
    law: '건축법 시행령',
    article: '제89조',
    title: '구조안전확인 의무 대상',
    category: '구조안전',
    severity: 'mandatory',
    description: '구조안전 및 내구성 확인서를 건축사 또는 구조기술사로부터 받아야 하는 대상.',
    condition: (p) => p.floors >= 2 || p.area >= 500,
    requirement: (p) => {
      if (p.floors >= 6 || p.area >= 10000) return '6층 이상 또는 연면적 10,000㎡ 이상: 구조기술사 협력설계 필수';
      return '구조안전 확인서 첨부 — 건축사 확인';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => {
      if (p.floors >= 6 || p.area >= 10000) return 'warning';
      return 'ok';
    },
    detailNote: '구조기술사법에 따른 협력설계 대상은 건축물의 구조안전 확보를 위해 구조 도면 및 구조계산서 제출 필수.'
  },

  {
    id: 'BA-011',
    law: '건축법 시행규칙',
    article: '제26조의2',
    title: '건축물 에너지 소비 총량제',
    category: '에너지',
    severity: 'mandatory',
    description: '연면적 500㎡ 이상 신축 건축물의 에너지 소비 총량 허가기준 적합성 검토 의무.',
    condition: (p) => p.area >= 500,
    requirement: (p) => {
      if (['hospital'].includes(p.usage)) return '병원: 에너지 소비 총량 허가기준 — 에너지절약계획서 제출 + EPI 점수 65점 이상';
      return '에너지절약계획서 제출 + 에너지성능지표(EPI) 점수 60점 이상';
    },
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.area >= 3000 ? 'warning' : 'ok',
    detailNote: '에너지절약계획서는 건축, 기계, 전기 분야별로 EPI 항목 체크 후 적합 여부 판단. 2025년부터 ZEB(제로에너지건축물) 의무화 확대 적용.'
  },

  {
    id: 'BA-012',
    law: '건축법 시행령',
    article: '제2조 제7호',
    title: '고층건축물 안전관리 특례',
    category: '구조안전',
    severity: 'mandatory',
    description: '30층 이상 또는 높이 120m 이상 고층건축물의 특별 안전관리 의무.',
    condition: (p) => p.floors >= 30,
    requirement: (p) => '고층건축물: 안전관리계획서 수립, 피난안전구역 설치, 정기안전점검 의무화',
    checkValue: (p) => `${p.floors}층 (${p.floors >= 30 ? '고층건축물 해당' : '해당 없음'})`,
    status: (p) => p.floors >= 30 ? 'fail' : 'ok',
    detailNote: '고층건축물은 피난안전구역(30층 이하마다 1개소)을 설치하여야 하며, 소방서와 협의하여 종합방재실 운영 계획을 수립해야 합니다.'
  },

  {
    id: 'BA-013',
    law: '건축법',
    article: '제48조',
    title: '구조내력 기준 (활하중·적설하중·풍압)',
    category: '구조안전',
    severity: 'mandatory',
    description: '건축물이 자중, 적재하중, 적설하중, 풍압, 지진, 기타 진동에 견딜 수 있는 구조내력 확보.',
    condition: (p) => true,
    requirement: (p) => {
      const loads = [];
      if (p.usage === 'gym') loads.push('체육관 바닥 활하중 5.0 kN/㎡ 이상');
      if (p.usage === 'hospital') loads.push('병원 바닥 활하중 3.0 kN/㎡ 이상');
      if (p.floors >= 20) loads.push('고층 풍하중 특별 설계 (기본풍속 26m/s 이상)');
      loads.push('지붕 적설하중 0.5 kN/㎡ (중부 이남), 1.0 kN/㎡ (북부)');
      return loads.join('; ');
    },
    checkValue: (p) => `${p.usage} / ${p.floors}층 / ${p.structure.toUpperCase()} 구조`,
    status: (p) => {
      if (['gym', 'hospital'].includes(p.usage) && p.floors >= 5) return 'warning';
      if (p.floors >= 20) return 'warning';
      return 'ok';
    },
    detailNote: '건축구조기준(KBC 2016)에 따른 하중 조합 및 안전율 적용 필요. 구조계산서에 전 하중 조합 명시.'
  },

  {
    id: 'BA-014',
    law: '건축법 시행령',
    article: '제91조의3',
    title: '건축물 범죄예방 설계기준 (CPTED)',
    category: '건축기준',
    severity: 'recommended',
    description: '일정 규모 이상의 건축물에 범죄예방 환경설계 기준 적용.',
    condition: (p) => ['apartment', 'commercial', 'office'].includes(p.usage) && p.area >= 500,
    requirement: (p) => {
      if (p.usage === 'apartment') return '공동주택: CPTED 설계기준 의무 적용 — 자연감시, 접근통제, 영역성 강화';
      return 'CPTED 설계기준 권장 적용 (가시성 확보, 조명 기준, 감시카메라)';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.usage === 'apartment' ? 'warning' : 'ok',
    detailNote: '공동주택은 CPTED 의무 적용. 조명 기준(주차장 150 lux, 복도 50 lux 이상) 충족 필요.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ② 내진설계기준 (KBC 건축구조기준 + 지진·화산의 재해대책에 관한 법률)
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'SE-001',
    law: '건축물 내진설계기준 (KBC 2016)',
    article: '0306.2',
    title: '내진설계 의무 대상',
    category: '내진설계',
    severity: 'mandatory',
    description: '연면적 200㎡ 이상 또는 3층 이상 건축물의 내진설계 의무화.',
    condition: (p) => p.area >= 200 || p.floors >= 3,
    requirement: (p) => {
      if (p.floors >= 16) return '내진특등급(I): 중요도계수 1.5 적용';
      if (['hospital', 'school'].includes(p.usage)) return '내진1등급(II): 중요도계수 1.2 적용 — 필수시설';
      if (p.floors >= 6) return '내진2등급(III): 중요도계수 1.0 적용';
      return '내진설계 기준 적용 (중요도 III)';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡ / ${p.structure.toUpperCase()}`,
    status: (p) => {
      if (p.floors >= 16 || ['hospital', 'school'].includes(p.usage)) return 'warning';
      if (p.area >= 200 || p.floors >= 3) return 'ok';
      return 'ok';
    },
    detailNote: '지진구역 I (한반도 전체): 재현주기 2,400년 지진에 대한 내진성능 확보. 지진하중은 반응스펙트럼 해석 또는 동적해석으로 산정.'
  },

  {
    id: 'SE-002',
    law: '건축물 내진설계기준 (KBC 2016)',
    article: '0306.4',
    title: '내진등급 — 필수시설 지정',
    category: '내진설계',
    severity: 'mandatory',
    description: '재해 발생 시 필수 기능을 수행하는 건축물의 내진 특등급 지정.',
    condition: (p) => ['hospital', 'school'].includes(p.usage),
    requirement: (p) => {
      if (p.usage === 'hospital') return '병원: 내진특등급(I) — 내진성능수준 붕괴방지 + 기능수행 동시 만족';
      if (p.usage === 'school') return '학교: 내진1등급(II) — 붕괴방지 수준 내진성능 확보';
      return '내진1등급 적용';
    },
    checkValue: (p) => `${p.usage === 'hospital' ? '병원(내진특등급)' : '학교(내진1등급)'} / ${p.structure.toUpperCase()}`,
    status: (p) => {
      if (p.structure === 'clt' && (p.usage === 'hospital' || p.usage === 'school')) return 'fail';
      return 'warning';
    },
    detailNote: 'CLT 목구조는 내진특등급 필수시설(병원·학교)에 권장하지 않습니다. RC 또는 SRC 구조를 검토하십시오.'
  },

  {
    id: 'SE-003',
    law: '건축물 내진설계기준',
    article: '0306.3',
    title: '비구조 요소 내진 설계',
    category: '내진설계',
    severity: 'mandatory',
    description: '배관, 덕트, 전기설비, 외장패널 등 비구조 요소의 내진 앵커 설계 의무.',
    condition: (p) => p.floors >= 3 && p.area >= 500,
    requirement: (p) => '비구조 요소(설비, 외장재, 칸막이벽)의 내진 앵커 설계 및 시공 확인서 제출',
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.floors >= 6 ? 'warning' : 'ok',
    detailNote: '비구조 요소의 내진 앵커 설계는 구조기술사 확인이 필요합니다. 특히 외장패널, 냉동기, 배전반 등 중량 설비에 중점 적용.'
  },

  {
    id: 'SE-004',
    law: '건축물 내진설계기준',
    article: '0312',
    title: '지하층 액상화 대책',
    category: '내진설계',
    severity: 'recommended',
    description: '연약 지반에서 지진 시 액상화 발생 가능성 평가 및 대책 수립.',
    condition: (p) => p.floors >= 10 || p.area >= 5000,
    requirement: (p) => '지반조사(SPT) 실시 → 액상화 위험도 평가 → 지반개량 또는 심층 기초 계획',
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.floors >= 20 ? 'warning' : 'ok',
    detailNote: '해안, 하천변, 매립지 등 연약지반 지역에서는 액상화 평가가 필수입니다.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ③ 소방시설 설치 및 관리에 관한 법률 + 시행령
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'FI-001',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '스프링클러 설치 의무',
    category: '소방설비',
    severity: 'mandatory',
    description: '스프링클러 설비 설치 의무 대상 건축물.',
    condition: (p) => p.floors >= 6 || p.area >= 1000 || ['hospital', 'commercial'].includes(p.usage),
    requirement: (p) => {
      if (p.usage === 'hospital') return '병원: 연면적 600㎡ 이상 — 스프링클러 전 층 설치 필수';
      if (p.usage === 'commercial') return '판매시설: 연면적 1,000㎡ 이상 — 전 층 스프링클러';
      if (p.floors >= 11) return '11층 이상: 전 층 스프링클러 설치 의무';
      if (p.floors >= 6 || p.area >= 3000) return '6층 이상 또는 연면적 3,000㎡ 이상: 스프링클러 설치';
      return '연면적 1,000㎡ 이상: 스프링클러 설치';
    },
    checkValue: (p) => `${p.usage} / ${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => {
      if (p.usage === 'hospital' && p.area >= 600) return 'fail';
      if (p.floors >= 11) return 'fail';
      if (p.floors >= 6 || p.area >= 3000) return 'warning';
      return 'ok';
    },
    detailNote: '스프링클러 설치 시 방화구획 면적 완화(3배) 가능. 습식·건식·일제살수식 중 용도에 맞는 방식 선택 필요.'
  },

  {
    id: 'FI-002',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '자동화재탐지설비 (감지기) 설치',
    category: '소방설비',
    severity: 'mandatory',
    description: '자동화재탐지설비 설치 의무 대상.',
    condition: (p) => p.area >= 500 || p.floors >= 3,
    requirement: (p) => {
      if (p.usage === 'hospital') return '병원: 전 구역 자동화재탐지설비 + 감지기 설치 (연기감지기 우선)';
      if (p.usage === 'apartment') return '공동주택: 각 세대 및 공용부 자동화재탐지설비';
      return `연면적 ${p.area >= 1000 ? '1,000㎡' : '500㎡'} 이상: 자동화재탐지설비 전 층 설치`;
    },
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ / ${p.floors}층`,
    status: (p) => {
      if (['hospital', 'apartment'].includes(p.usage)) return 'warning';
      if (p.area >= 1000) return 'warning';
      return 'ok';
    },
    detailNote: '감지기 종류: 연기감지기(1종·2종), 열감지기(정온식·차동식). 용도별로 적합한 감지기 선정 필요. 주방은 열감지기 적용.'
  },

  {
    id: 'FI-003',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '옥내소화전 설치',
    category: '소방설비',
    severity: 'mandatory',
    description: '옥내소화전 설비 설치 의무 대상.',
    condition: (p) => p.area >= 1500 || p.floors >= 4,
    requirement: (p) => '연면적 1,500㎡ 이상 또는 4층 이상: 옥내소화전 설치 (30m 이내 배치, 방수압력 0.17 MPa 이상)',
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ / ${p.floors}층`,
    status: (p) => (p.area >= 1500 || p.floors >= 4) ? 'warning' : 'ok',
    detailNote: '소화전 호스 접결구는 각 층 계단 부근에 배치. 소방차 접근 가능한 도로(폭 4m 이상)와 연결된 소화전 설치 위치 확보 필요.'
  },

  {
    id: 'FI-004',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '비상방송설비 설치',
    category: '소방설비',
    severity: 'mandatory',
    description: '비상방송설비 설치 의무 대상.',
    condition: (p) => p.area >= 3500 || p.floors >= 11 || ['hospital', 'school', 'commercial'].includes(p.usage),
    requirement: (p) => '비상방송설비: 각 층 스피커 배치, 화재 발생 시 자동 경보 연동',
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ / ${p.floors}층`,
    status: (p) => (p.area >= 3500 || p.floors >= 11) ? 'warning' : 'ok',
    detailNote: '비상방송설비는 자동화재탐지설비와 연동. 음향장치 음압 90 dB 이상, 각 층 수평거리 25m 이내 스피커 배치.'
  },

  {
    id: 'FI-005',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '비상콘센트 설치 (11층 이상)',
    category: '소방설비',
    severity: 'mandatory',
    description: '11층 이상 고층건물 소화 활동을 위한 비상콘센트 설치.',
    condition: (p) => p.floors >= 11,
    requirement: (p) => '11층 이상: 각 층 계단부근 비상콘센트 설치 (220V, 단상, 15A 이상)',
    checkValue: (p) => `${p.floors}층`,
    status: (p) => p.floors >= 11 ? 'warning' : 'ok',
    detailNote: '비상콘센트 설비는 전용 회로(내화배선)로 구성, 소방전원 보존형 발전기와 연결.'
  },

  {
    id: 'FI-006',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '연결살수설비 · 연결송수관설비',
    category: '소방설비',
    severity: 'mandatory',
    description: '5층 이상 건축물의 연결송수관 설비 설치 의무.',
    condition: (p) => p.floors >= 5 || p.area >= 1000,
    requirement: (p) => {
      if (p.floors >= 11) return '11층 이상: 연결송수관 쌍구형 방수구, 방수압력 0.35 MPa 이상';
      return '5층 이상 또는 연면적 1,000㎡ 이상: 연결살수설비 또는 연결송수관설비 설치';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.floors >= 5 || p.area >= 1000) ? 'warning' : 'ok',
    detailNote: '연결송수관설비의 방수구는 각 층 계단 부근에 설치, 11층 이상 건물은 전 층 설치 의무.'
  },

  {
    id: 'FI-007',
    law: '소방시설법 시행령',
    article: '별표 4',
    title: '제연설비 설치 의무',
    category: '소방설비',
    severity: 'mandatory',
    description: '특별피난계단 부속실 및 11층 이상 건물의 제연설비 의무.',
    condition: (p) => p.floors >= 11 || (p.floors >= 5 && ['commercial', 'hospital'].includes(p.usage)),
    requirement: (p) => {
      if (p.floors >= 16) return '특별피난계단 부속실 + 거실 제연설비 (급기·배기 겸용)';
      return '특별피난계단 부속실 또는 계단실 제연설비 설치';
    },
    checkValue: (p) => `${p.floors}층`,
    status: (p) => p.floors >= 11 ? 'fail' : (p.floors >= 5 ? 'warning' : 'ok'),
    detailNote: '제연설비는 화재안전기준(NFSC 501)에 따라 설계. 차압 50 Pa 이상 유지, 출입문 개폐력 110N 이하 기준.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ④ 건축물의 에너지절약설계기준 (국토교통부 고시)
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'EN-001',
    law: '건축물 에너지절약설계기준',
    article: '제2조',
    title: '에너지절약계획서 제출 의무',
    category: '에너지절약',
    severity: 'mandatory',
    description: '연면적 500㎡ 이상 건축물의 에너지절약계획서 제출 의무.',
    condition: (p) => p.area >= 500,
    requirement: (p) => {
      if (p.area >= 3000) return '연면적 3,000㎡ 이상: 에너지절약계획서 + 기계·전기 분야 EPI 점수 60점 이상';
      return '연면적 500㎡ 이상: 에너지절약계획서 제출 (건축허가 첨부 서류)';
    },
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.area >= 500 ? 'warning' : 'ok',
    detailNote: '에너지성능지표(EPI) 100점 기준 — 건축 부문: 단열·기밀, 기계 부문: 효율설비, 전기 부문: 조명·변압기. 60점 이상 득점 필수.'
  },

  {
    id: 'EN-002',
    law: '건축물 에너지절약설계기준',
    article: '제21조',
    title: '단열재 최소 열관류율 기준 (중부지방)',
    category: '에너지절약',
    severity: 'mandatory',
    description: '지역별·부위별 단열재 최소 두께 및 열관류율 기준.',
    condition: (p) => p.area >= 500,
    requirement: (p) => {
      const u = {
        apartment: '공동주택 — 외벽 0.210 W/㎡K, 지붕 0.150 W/㎡K, 바닥 0.200 W/㎡K (중부2지역)',
        hospital: '의료시설 — 외벽 0.260 W/㎡K, 지붕 0.180 W/㎡K',
        office: '업무시설 — 외벽 0.260 W/㎡K, 창호 1.0 W/㎡K',
        school: '교육시설 — 외벽 0.260 W/㎡K, 지붕 0.180 W/㎡K',
        commercial: '판매시설 — 외벽 0.320 W/㎡K, 창호 1.2 W/㎡K',
        gym: '운동시설 — 외벽 0.320 W/㎡K'
      };
      return u[p.usage] || '용도별 단열기준 적용';
    },
    checkValue: (p) => `${p.usage} / ${p.structure.toUpperCase()} 구조`,
    status: (p) => {
      if (p.structure === 'steel' && p.usage === 'apartment') return 'warning'; // 냉교 취약
      return 'ok';
    },
    detailNote: '철골구조는 열교(냉교) 발생 취약 — 열교 차단재(Thermal Break) 설치 필수. CLT는 목재 자체 단열성능 활용 가능.'
  },

  {
    id: 'EN-003',
    law: '건축물 에너지절약설계기준',
    article: '제4조',
    title: '신재생에너지 설비 의무비율',
    category: '에너지절약',
    severity: 'mandatory',
    description: '공공건축물 및 일정 규모 이상 건축물의 신재생에너지 의무 설치 비율.',
    condition: (p) => p.area >= 3000 && ['school', 'hospital'].includes(p.usage),
    requirement: (p) => '공공건축물(학교·병원): 예상 에너지 사용량의 30% 이상 신재생에너지로 공급',
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.area >= 3000 && ['school', 'hospital'].includes(p.usage)) ? 'warning' : 'ok',
    detailNote: '태양광(PV), 태양열, 지열, 연료전지 중 선택. 옥상 면적, 향(향일성), 음영 분석 후 설치 용량 결정.'
  },

  {
    id: 'EN-004',
    law: '녹색건축물 조성 지원법',
    article: '제17조',
    title: '제로에너지건축물(ZEB) 인증 의무',
    category: '에너지절약',
    severity: 'mandatory',
    description: '2024년부터 공공건축물 연면적 500㎡ 이상은 ZEB 인증 의무화.',
    condition: (p) => ['hospital', 'school'].includes(p.usage) && p.area >= 500,
    requirement: (p) => 'ZEB 인증 1~5등급 (1등급: 에너지자립률 100% 이상). 공공건축물: ZEB 5등급 이상 필수',
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.area >= 500 && ['hospital', 'school'].includes(p.usage)) ? 'warning' : 'ok',
    detailNote: '에너지자립률 = (신재생에너지 생산량 / 에너지소요량) × 100%. BEMS 설치 시 ZEB 인증 유리.'
  },

  {
    id: 'EN-005',
    law: '건축물 에너지절약설계기준',
    article: '제11조',
    title: '고효율 조명설비 기준',
    category: '에너지절약',
    severity: 'mandatory',
    description: '실내조명은 LED 조명 또는 고효율 형광등 이상의 에너지 효율 기준 적용.',
    condition: (p) => p.area >= 500,
    requirement: (p) => 'LED 조명 사용 및 조명밀도(LPD) 기준 준수: 사무실 8 W/㎡, 병원 10 W/㎡ 이하',
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => 'ok',
    detailNote: '재실감지 센서, 주광 연동 조명제어, 점멸구역 구분 등 조명 제어 시스템 적용으로 EPI 추가 점수 획득 가능.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ⑤ 장애인·노인·임산부 등의 편의증진 보장에 관한 법률
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'AC-001',
    law: '장애인등편의법 시행령',
    article: '별표 2',
    title: '장애인 편의시설 설치 의무 대상',
    category: '편의시설',
    severity: 'mandatory',
    description: '대상시설에 따른 장애인 편의시설 설치 의무.',
    condition: (p) => p.area >= 300 || ['hospital', 'school', 'commercial'].includes(p.usage),
    requirement: (p) => {
      if (p.usage === 'hospital') return '의료시설: 장애인 전용주차구역, 경사로, 점자블록, 장애인 화장실, 접근로 의무';
      if (p.usage === 'school') return '교육시설: 전 건물 장애인 접근 보장, 장애인 엘리베이터, 점자블록';
      if (p.usage === 'commercial') return '판매시설(500㎡ 이상): 장애인 주차, 경사로, 엘리베이터, 화장실';
      return '연면적 300㎡ 이상: 장애인 경사로 또는 승강기 + 장애인 화장실 1개소 이상';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => {
      if (['hospital', 'school', 'commercial'].includes(p.usage)) return 'warning';
      if (p.area >= 300) return 'warning';
      return 'ok';
    },
    detailNote: '장애인 주차구역: 총 주차대수의 2~4% 이상. 장애인 화장실: 유효 폭 1.4m 이상, 활동 공간 1.4m×1.4m 확보.'
  },

  {
    id: 'AC-002',
    law: '장애인등편의법 시행령',
    article: '별표 2',
    title: '장애인용 승강기 설치',
    category: '편의시설',
    severity: 'mandatory',
    description: '6층 이상 의무 대상시설의 장애인용 엘리베이터 설치.',
    condition: (p) => p.floors >= 6 || (['hospital', 'school', 'commercial'].includes(p.usage) && p.floors >= 2),
    requirement: (p) => '장애인용 엘리베이터: 유효 폭 0.8m 이상, 깊이 1.35m 이상, 점자 표시 버튼, 음성안내 장치',
    checkValue: (p) => `${p.floors}층 / ${p.usage}`,
    status: (p) => (p.floors >= 6 || ['hospital', 'school'].includes(p.usage)) ? 'warning' : 'ok',
    detailNote: '장애인용 엘리베이터는 일반 승용 엘리베이터와 겸용 가능. 단, 기준 치수(유효폭 0.9m 권장) 충족 시.'
  },

  {
    id: 'AC-003',
    law: '장애인등편의법',
    article: '제8조',
    title: '접근로 및 경사로 기준',
    category: '편의시설',
    severity: 'mandatory',
    description: '건축물 주출입구까지 장애인 접근 가능한 경사로 또는 평탄한 접근로 설치.',
    condition: (p) => p.area >= 300 || ['hospital', 'school', 'commercial'].includes(p.usage),
    requirement: (p) => '접근로 유효 폭 1.2m 이상, 경사도 1:12 이하 (1:8까지 완화 가능), 표면 미끄럼 방지 처리',
    checkValue: (p) => `${p.usage} / ${p.area.toLocaleString()}㎡`,
    status: (p) => ['hospital', 'school'].includes(p.usage) ? 'warning' : 'ok',
    detailNote: '경사로 양측에 손잡이(높이 0.85m, 0.65m 각각) 설치. 경사로 길이 1.8m 이상 시 중간 참(1.5m×1.5m) 설치.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ⑥ 건축물의 설비기준 등에 관한 규칙
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'EQ-001',
    law: '건축물의 설비기준 등에 관한 규칙',
    article: '제11조',
    title: '환기설비 설치 기준',
    category: '설비기준',
    severity: 'mandatory',
    description: '신축 건축물의 자연환기 또는 기계환기 설비 설치 의무.',
    condition: (p) => true,
    requirement: (p) => {
      if (p.usage === 'apartment') return '공동주택: 0.5회/시간 이상 환기 성능 확보 (시간당 1회 이상 권장)';
      if (p.usage === 'hospital') return '병원: 수술실·중환자실 15회/시간 이상 환기, 일반병실 2회/시간 이상';
      if (p.usage === 'school') return '교실: 학생 1인당 21.6 ㎥/시간 이상 환기량 확보';
      return '사무실·상업: 1인당 25 ㎥/시간 이상 환기량 (외기 도입)';
    },
    checkValue: (p) => `${p.usage} / ${p.floors}층`,
    status: (p) => ['hospital', 'school'].includes(p.usage) ? 'warning' : 'ok',
    detailNote: '환기설비 열회수형 환기장치(HRV) 설치 시 에너지절약 효율 향상. 지하층은 기계환기 의무.'
  },

  {
    id: 'EQ-002',
    law: '건축물의 설비기준 등에 관한 규칙',
    article: '제13조',
    title: '급수·위생설비 기준',
    category: '설비기준',
    severity: 'mandatory',
    description: '용도별 급수량 및 위생기구 수 기준.',
    condition: (p) => true,
    requirement: (p) => {
      const req = {
        apartment: '세대별 급수량: 250 L/인·일 이상, 저수탱크 1일 사용량 확보',
        hospital: '병원 급수: 병상 1개당 400~600 L/일. 정수·연수 시스템 별도 설치',
        school: '학생 1인당 60 L/일. 냉·온수 급수 + 세면대 기준 준수',
        office: '재실자 1인당 50 L/일. 화장실 위생기구 기준 (20인당 대변기 1개)',
        commercial: '판매 면적 기준 위생기구 수 산정. 화장실 50㎡당 대변기 1개',
        gym: '샤워시설: 이용자 10명당 샤워기 1개 이상'
      };
      return req[p.usage] || '용도별 위생기준 적용';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => ['hospital', 'gym'].includes(p.usage) ? 'warning' : 'ok',
    detailNote: '급수 공급 방식: 수도직결식, 가압탱크식, 고가탱크식. 고층(6층 이상)은 가압 부스터 펌프 설치 필요.'
  },

  {
    id: 'EQ-003',
    law: '건축물의 설비기준 등에 관한 규칙',
    article: '제14조',
    title: '비상발전기 및 예비전원 설비',
    category: '설비기준',
    severity: 'mandatory',
    description: '일정 규모 이상 건축물 또는 필수시설의 비상전원 설비 설치.',
    condition: (p) => p.floors >= 11 || p.area >= 10000 || ['hospital'].includes(p.usage),
    requirement: (p) => {
      if (p.usage === 'hospital') return '병원: 비상발전기 (용량: 최소 30분 운전) + UPS 설치 필수. 소방전원 보존형';
      if (p.floors >= 30) return '30층 이상: 비상발전기 용량 2시간 이상 운전 + 자동절체스위치(ATS)';
      return '비상발전기: 소방부하 + 비상조명 용량 이상, 40초 이내 자동 기동';
    },
    checkValue: (p) => `${p.usage} / ${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => {
      if (p.usage === 'hospital') return 'fail';
      if (p.floors >= 11) return 'warning';
      return 'ok';
    },
    detailNote: '비상발전기 설치 장소: 피난층 또는 지하층, 방음·방진 조치. 정기검사(6개월마다) 및 부하시험 실시.'
  },

  {
    id: 'EQ-004',
    law: '건축물의 설비기준 등에 관한 규칙',
    article: '제20조',
    title: '냉방설비 대체 냉방(지역냉방·흡수식) 허용',
    category: '설비기준',
    severity: 'recommended',
    description: '에너지 효율 향상을 위한 냉방 방식 다양화 허용.',
    condition: (p) => p.area >= 3000 && ['office', 'commercial', 'hospital'].includes(p.usage),
    requirement: (p) => '지역냉방, 흡수식 냉동기, 빙축열 시스템 등 대체 냉방 방식 검토',
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => 'ok',
    detailNote: '빙축열 시스템: 심야전력 활용 경제성 우수. 지역냉방 공급구역 확인 후 연결 계획 수립.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ⑦ 주차장법 + 주차장법 시행령
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'PK-001',
    law: '주차장법 시행령',
    article: '별표 1',
    title: '부설 주차장 설치 기준',
    category: '주차·교통',
    severity: 'mandatory',
    description: '용도별 건축물 연면적 대비 의무 주차 대수 기준.',
    condition: (p) => p.area >= 500,
    requirement: (p) => {
      const rates = {
        apartment: '세대당 1대 이상 (전용 60㎡ 이하 0.7대)',
        hospital: '시설 면적 200㎡당 1대 이상',
        school: '시설 면적 300㎡당 1대 이상',
        office: '업무시설: 150㎡당 1대',
        commercial: '판매시설: 150㎡당 1대 (지방자치단체 조례 우선)',
        gym: '운동시설: 400㎡당 1대'
      };
      const minCars = Math.ceil(p.area / { apartment: 85, hospital: 200, school: 300, office: 150, commercial: 150, gym: 400 }[p.usage]);
      return `${rates[p.usage]} → 최소 약 ${minCars}대 이상`;
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.area >= 1000 ? 'warning' : 'ok',
    detailNote: '지방자치단체 조례에 따라 기준이 강화될 수 있음. 주차장 면적 1대당 12.5㎡(일반형), 최소 2.5m×5.0m 확보.'
  },

  {
    id: 'PK-002',
    law: '주차장법',
    article: '제19조의2',
    title: '전기차 충전설비 설치 의무',
    category: '주차·교통',
    severity: 'mandatory',
    description: '주차대수 50대 이상 시설의 전기차 충전설비 의무 설치.',
    condition: (p) => {
      const minCars = Math.ceil(p.area / { apartment: 85, hospital: 200, school: 300, office: 150, commercial: 150, gym: 400 }[p.usage] || 150);
      return minCars >= 50;
    },
    requirement: (p) => {
      const minCars = Math.ceil(p.area / { apartment: 85, hospital: 200, school: 300, office: 150, commercial: 150, gym: 400 }[p.usage] || 150);
      const evRequired = Math.ceil(minCars * 0.05);
      return `전기차 충전구역: 총 주차대수의 5% 이상 = 약 ${evRequired}면 이상`;
    },
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ / ${p.usage}`,
    status: (p) => {
      const minCars = Math.ceil(p.area / { apartment: 85, hospital: 200, school: 300, office: 150, commercial: 150, gym: 400 }[p.usage] || 150);
      return minCars >= 50 ? 'warning' : 'ok';
    },
    detailNote: '급속 충전기(50kW 이상) 2% + 완속 충전기 3% 이상. 아파트는 세대수 대비 30% 이상 충전 콘센트 설치 권장.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ⑧ 용도별 특수 규정
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'SP-001',
    law: '공동주택관리법 시행령',
    article: '제2조',
    title: '공동주택 의무관리 대상',
    category: '용도별특수',
    severity: 'mandatory',
    description: '300세대 이상 공동주택의 의무 관리 적용.',
    condition: (p) => p.usage === 'apartment' && p.area >= 15000,
    requirement: (p) => '300세대 이상 공동주택: 관리주체 지정, 입주자대표회의 구성, 장기수선계획 수립 의무',
    checkValue: (p) => `공동주택 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.usage === 'apartment' && p.area >= 15000) ? 'warning' : 'ok',
    detailNote: '장기수선계획: 주요 시설의 교체·보수 계획을 20년 이상으로 수립. 의무관리 대상은 주택관리사 선임 필수.'
  },

  {
    id: 'SP-002',
    law: '의료법 시행규칙',
    article: '별표 3',
    title: '병원 시설 기준 — 면적 및 구조',
    category: '용도별특수',
    severity: 'mandatory',
    description: '의료기관 시설의 기준 — 병상 1개당 면적, 통로 폭, 격리병실 기준.',
    condition: (p) => p.usage === 'hospital',
    requirement: (p) => '입원실: 1인실 10㎡ 이상, 다인실 환자 1인당 6.3㎡ 이상. 복도 폭: 양측 개방 2.4m 이상. 음압격리병실 설치 권장',
    checkValue: (p) => `병원 / ${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => p.usage === 'hospital' ? 'warning' : 'ok',
    detailNote: '병원 신축 시 보건복지부 의료기관 인증 기준(QI) 동시 검토 필요. 수술실·ICU의 공기청정도(청정도 등급) 기준 별도 적용.'
  },

  {
    id: 'SP-003',
    law: '학교시설사업 촉진법',
    article: '제5조의2',
    title: '학교 교실 단위면적 및 채광·환기',
    category: '용도별특수',
    severity: 'mandatory',
    description: '학교 교실의 1인당 단위면적, 채광창 면적비율, 환기 기준.',
    condition: (p) => p.usage === 'school',
    requirement: (p) => '교실 1인당 바닥면적: 1.5㎡ 이상. 창면적/바닥면적 비율: 1/5 이상. 교실 간 방음: 차음성능 40dB 이상',
    checkValue: (p) => `학교 / ${p.floors}층`,
    status: (p) => p.usage === 'school' ? 'warning' : 'ok',
    detailNote: '학교 옥내체육관은 내진설계 특별 강화 대상. 개교 시 교육청 시설 검사 통과 필요.'
  },

  {
    id: 'SP-004',
    law: '건축법 시행령',
    article: '별표 1',
    title: '판매시설·업무시설 용도 분류 및 면적 기준',
    category: '용도별특수',
    severity: 'mandatory',
    description: '판매시설과 업무시설의 건축법상 용도 분류 및 상위 법령 적용 기준.',
    condition: (p) => ['commercial', 'office'].includes(p.usage),
    requirement: (p) => {
      if (p.usage === 'commercial') return '판매시설(대규모점포): 연면적 3,000㎡ 이상 — 유통산업발전법에 따른 대규모점포 등록 필요';
      return '업무시설: 건축법상 업무시설 분류. 바닥면적 합계 500㎡ 이상 — 오피스텔·준주택 여부 확인';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.usage === 'commercial' && p.area >= 3000) ? 'warning' : 'ok',
    detailNote: '대규모점포(3,000㎡ 이상): 영업 개시 전 지자체 등록 필수. 식품 위생관리 구역 별도 설계.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ⑨ 지속가능성 · 친환경건축물 인증
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'GR-001',
    law: '녹색건축물 조성 지원법',
    article: '제16조',
    title: '녹색건축인증(G-SEED) 적용 기준',
    category: '친환경인증',
    severity: 'recommended',
    description: '공공기관 발주 건축물의 녹색건축인증 의무 취득.',
    condition: (p) => p.area >= 3000 && ['hospital', 'school', 'office'].includes(p.usage),
    requirement: (p) => {
      if (['hospital', 'school'].includes(p.usage)) return '공공건축물: G-SEED 일반등급 이상 의무 취득. 5개 항목(토지이용·교통, 에너지, 재료·자원, 물순환, 유지관리) 종합 평가';
      return 'G-SEED 인증 취득 권장 (취득 시 용적률 완화 인센티브 가능)';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.area >= 3000 && ['hospital', 'school'].includes(p.usage)) ? 'warning' : 'ok',
    detailNote: 'G-SEED 등급: 최우수(그린1등급) → 우수(그린2등급) → 일반(그린3,4등급). 취득 시 건설기술진흥법에 따른 가점 부여.'
  },

  {
    id: 'GR-002',
    law: '녹색건축물 조성 지원법',
    article: '제15조',
    title: '기존 건축물 에너지 효율 등급 인증',
    category: '친환경인증',
    severity: 'recommended',
    description: '에너지 효율 등급 인증 제도 (1+++ ~ 7등급).',
    condition: (p) => p.area >= 500,
    requirement: (p) => {
      if (p.usage === 'apartment') return '공동주택: 에너지효율 1등급(90 kWh/㎡·년 이하) 이상 권장. 취득 시 세제 혜택';
      return '비주거: 에너지효율 1등급(140 kWh/㎡·년 이하) 취득 권장';
    },
    checkValue: (p) => `${p.usage} / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => 'ok',
    detailNote: '에너지효율등급 인증은 한국에너지공단에서 수행. 1등급 이상 취득 시 분양 홍보 가점, 취득세 감면 혜택.'
  },

  {
    id: 'GR-003',
    law: '건설기술진흥법',
    article: '제62조',
    title: '건설공사 품질관리 계획 수립',
    category: '시공관리',
    severity: 'mandatory',
    description: '총 공사금액 100억 이상 건설공사의 품질관리계획서 제출 의무.',
    condition: (p) => {
      const estCost = p.area * 180 * 10000 / 100000000;
      return estCost >= 100;
    },
    requirement: (p) => '품질관리계획서 작성 + 착공 전 제출. 공사 중 품질시험 실시 계획 포함',
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ → 추정 공사비 약 ${Math.round(p.area * 180 / 10000)}억 원`,
    status: (p) => {
      const estCost = p.area * 180 * 10000 / 100000000;
      return estCost >= 100 ? 'warning' : 'ok';
    },
    detailNote: '품질관리계획서: KS 규격 시험, 레미콘·철근 품질 시험 주기 명시. 감리자 검토 후 시행.'
  },

  /* ══════════════════════════════════════════════════════════════════════════
     ⑩ 기타 관련 법령
     ══════════════════════════════════════════════════════════════════════════ */

  {
    id: 'OT-001',
    law: '건설산업기본법',
    article: '제40조',
    title: '건설공사 하도급 계획 및 건설업 등록',
    category: '시공관리',
    severity: 'mandatory',
    description: '일정 규모 이상 공사의 건설업 등록 및 하도급 규정 준수.',
    condition: (p) => p.area >= 1000,
    requirement: (p) => '전문건설업자에게 하도급 시 원도급금액의 82% 이상 지급. 불법 하도급 금지',
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => 'ok',
    detailNote: '하도급 법정 한도 초과 시 건설산업기본법 위반. 계약서 및 대금 지급 내역 보관 의무(5년).'
  },

  {
    id: 'OT-002',
    law: '산업안전보건법',
    article: '제73조',
    title: '건설현장 안전보건관리 계획',
    category: '시공관리',
    severity: 'mandatory',
    description: '공사금액 120억 이상 건설현장의 안전보건관리 계획서 제출.',
    condition: (p) => {
      const estCost = p.area * 180 * 10000 / 100000000;
      return estCost >= 120;
    },
    requirement: (p) => '안전보건관리 계획서 제출 + 안전보건조정자 선임. 추락·낙하·붕괴 예방 대책 포함',
    checkValue: (p) => `추정 공사비 약 ${Math.round(p.area * 180 / 10000)}억 원`,
    status: (p) => {
      const estCost = p.area * 180 * 10000 / 100000000;
      return estCost >= 120 ? 'warning' : 'ok';
    },
    detailNote: '고용노동부 고시 기준 이상의 안전관리비 계상 (총공사비의 약 1.86~3.43% 수준).'
  },

  {
    id: 'OT-003',
    law: '환경영향평가법',
    article: '제9조',
    title: '소규모 환경영향평가 대상',
    category: '환경',
    severity: 'mandatory',
    description: '일정 규모 이상 사업의 소규모 환경영향평가 실시 의무.',
    condition: (p) => p.area >= 10000 || p.floors >= 20,
    requirement: (p) => {
      if (p.area >= 30000) return '대규모 개발: 환경영향평가 대상 — 환경부 협의 필수 (1년 이상 소요 예상)';
      return '소규모 환경영향평가 대상 — 대기, 수질, 토양, 소음·진동 항목 평가';
    },
    checkValue: (p) => `연면적 ${p.area.toLocaleString()}㎡ / ${p.floors}층`,
    status: (p) => {
      if (p.area >= 30000) return 'fail';
      if (p.area >= 10000) return 'warning';
      return 'ok';
    },
    detailNote: '환경영향평가는 허가 전 수개월~수년 소요. 초기 사업 계획 단계에서 검토 필수. 인근 문화재 유무도 확인 필요.'
  },

  {
    id: 'OT-004',
    law: '건축법',
    article: '제22조',
    title: '건축물 사용승인 절차',
    category: '인허가',
    severity: 'mandatory',
    description: '건축공사 완료 후 사용승인 신청 및 허가권자 현장 확인.',
    condition: (p) => true,
    requirement: (p) => {
      if (p.floors >= 11 || p.area >= 10000) return '11층 이상 또는 연면적 10,000㎡ 이상: 허가권자 현장검사 필수 (분야별 감리 완료 확인 포함)';
      return '사용승인 신청 → 현장 확인 → 사용승인서 교부';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => (p.floors >= 11 || p.area >= 10000) ? 'warning' : 'ok',
    detailNote: '사용승인 전 소방시설 완공검사, 승강기 안전검사, 도시가스 연결 검사 등 각 분야 완료증 확보 필수.'
  },

  {
    id: 'OT-005',
    law: '건축법',
    article: '제25조',
    title: '건축 공사감리 지정',
    category: '인허가',
    severity: 'mandatory',
    description: '건축공사 시 설계자 또는 허가권자가 지정하는 공사감리자 선정 의무.',
    condition: (p) => p.area >= 500 || p.floors >= 3,
    requirement: (p) => {
      if (p.floors >= 16 || p.area >= 30000) return '건축사 상주 감리: 16층 이상 또는 연면적 30,000㎡ 이상';
      if (p.floors >= 5 || p.area >= 5000) return '건축사 비상주 감리 (주요 공정별 방문 확인)';
      return '소규모 건축 감리 또는 현장확인';
    },
    checkValue: (p) => `${p.floors}층 / 연면적 ${p.area.toLocaleString()}㎡`,
    status: (p) => {
      if (p.floors >= 16 || p.area >= 30000) return 'warning';
      if (p.floors >= 5 || p.area >= 5000) return 'warning';
      return 'ok';
    },
    detailNote: '감리 종류: 건축사 감리, 건설기술인 감리(감리전문회사). 공사 감리비는 공사비 대비 일정 비율로 산정.'
  },

];

/* ==========================================================================
   카테고리 메타데이터 (표시 이름 및 아이콘)
   ========================================================================== */
window.LAW_CATEGORIES = {
  '피난·방화':    { icon: 'fa-fire-extinguisher', color: '#F43F5E' },
  '내화구조':     { icon: 'fa-shield-halved',      color: '#F59E0B' },
  '건축기준':     { icon: 'fa-ruler-combined',     color: '#3B82F6' },
  '구조안전':     { icon: 'fa-building-columns',   color: '#10B981' },
  '내진설계':     { icon: 'fa-wave-square',        color: '#6366F1' },
  '소방설비':     { icon: 'fa-fire-flame-curved',  color: '#F97316' },
  '에너지절약':   { icon: 'fa-bolt',               color: '#84CC16' },
  '설비기준':     { icon: 'fa-gears',              color: '#06B6D4' },
  '편의시설':     { icon: 'fa-wheelchair',         color: '#A855F7' },
  '주차·교통':    { icon: 'fa-square-parking',     color: '#64748B' },
  '용도별특수':   { icon: 'fa-circle-exclamation', color: '#EC4899' },
  '친환경인증':   { icon: 'fa-leaf',               color: '#22C55E' },
  '시공관리':     { icon: 'fa-hard-hat',           color: '#EAB308' },
  '환경':         { icon: 'fa-seedling',           color: '#14B8A6' },
  '인허가':       { icon: 'fa-file-signature',     color: '#8B5CF6' },
};

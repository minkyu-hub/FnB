# 매장 정산 대시보드

직영 5개 매장의 매출(현금/카드), 거래처별 지출, 인건비를 입력하고 매장별 손익과
추이를 확인하는 내부용 정산/운영 대시보드입니다.

## 주요 기능

- **매출 입력**: 매장별로 날짜, 현금매출, 카드매출을 입력
- **지출 입력**: 거래처명 + 지출 항목(식자재/임대료/공과금 등)으로 지출 기록
- **인건비 입력**: 매장별 인건비를 날짜 단위로 기록
- **대시보드**: 기간(오늘/7일/30일/이번 달/직접 선택)과 매장을 필터링해
  - 총매출·총지출·인건비·영업이익·이익률 요약
  - 일별 매출·이익 추이 그래프
  - 지출 항목 구성 그래프
  - 5개 매장 매출·지출·인건비·이익 비교 그래프
  - 매장별 상세 테이블
- **매장 관리**: 매장명 수정/추가/삭제

## 기술 스택

Next.js (App Router) + TypeScript + Tailwind CSS + Prisma + SQLite + Recharts

## 시작하기

```bash
npm install
cp .env.example .env
npx prisma migrate deploy   # DB 생성 및 스키마 적용
npx prisma db seed          # 매장 5곳(강남점/홍대점/성수점/판교점/부산서면점) 초기 등록
npm run dev
```

브라우저에서 http://localhost:3000 접속.

> 시드로 등록되는 매장명은 예시입니다. `/stores` 페이지에서 실제 운영 중인 매장명으로
> 바꿔주세요.

## 데이터 저장 위치

`prisma/dev.db` (SQLite 파일)에 저장됩니다. 별도 DB 서버 없이 로컬 파일로 동작하며,
운영 규모가 커지면 `DATABASE_URL`을 PostgreSQL/MySQL 등으로 바꿔 Prisma 스키마의
`datasource` provider만 교체하면 됩니다.

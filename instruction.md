# 웹 프로젝트 작업지시서 — 일별 체크리스트 (Firebase + Vercel)

## 0. 목표
- “일별 체크리스트를 기록하고 완료하는 느낌”에 최적화된 개인용 웹 앱을 만든다.
- **사용성 최우선**: 빠르게 추가/완료/수정이 가능하고, 직관적이며, 최신 트렌드(Notion/Toss 느낌)의 UI/UX를 반영한다.
- **Firebase**를 DB/인증/호스팅 연동 기반으로 사용하고, **Vercel**로 배포한다.
- **나만 사용** 가능하도록 인증 장치를 반드시 둔다(구글 로그인 + allowlist).

---

## 1. 기술 스택 (기본안)
- Frontend: **Next.js (App Router) + TypeScript**
- Styling: **Tailwind CSS**
- UI 컴포넌트: **shadcn/ui**
- 상태/서버: React Server Components + 필요한 곳만 Client Component
- DB/인증: **Firebase (Firestore + Auth)**
- 배포: **Vercel**
- 폰트: Pretendard 또는 Inter(가독성 우선)
- 날짜 처리: dayjs 또는 date-fns

> 원칙: “설치/운영이 단순” + “UI 구현 속도” + “Vercel 최적화”를 기준으로 선택.

---

## 2. 핵심 UX/IA 요구사항
### 2.1 전반적 UX 원칙
- 클릭/탭 수 최소화: **추가 → 완료 체크**까지 최대 1~2번 행동
- 로딩/리프레시 최소화: optimistic update + skeleton 사용
- 모바일/데스크탑 모두 쾌적(반응형 필수)
- Notion/Toss 느낌:
  - 넉넉한 여백, 큰 타이포(헤더), 미니멀 아이콘
  - 카드/리스트 혼합, 부드러운 애니메이션(과하지 않게)
  - “오늘” 중심의 명확한 정보 구조

### 2.2 화면 구성 (MVP)
1) **Today(메인)**
- 상단: 날짜(오늘), 요약(완료/전체), 간단한 동기부여 문구(선택)
- 본문: 오늘 체크리스트
  - 항목: 체크박스 + 제목 + (옵션: 메모/태그/우선순위)
  - 완료 토글 시 부드러운 애니메이션 & 완료 섹션으로 이동(접기 가능)
- 하단/상단에 “빠른 추가” 입력창:
  - Enter로 추가
  - 입력 후 자동 포커스 유지 옵션
- “템플릿에서 가져오기”(선택): 매일 반복되는 루틴을 오늘에 복사

2) **Calendar/History**
- 캘린더 또는 날짜 리스트에서 특정 날짜 선택
- 선택 날짜의 체크리스트 조회/수정 가능
- “이 날 전체 완료” 같은 위험한 기능은 금지(오작동 방지)

3) **Settings**
- Google 로그인 정보 표시
- 내 계정만 허용(allowlist) 상태 표시
- 기본 템플릿(루틴) 관리 (선택)
- 데이터 내보내기(JSON/CSV) (선택)

---

## 3. 데이터 모델 (Firestore) — 기본안
### 3.1 컬렉션 구조
- users/{uid}
  - email: string
  - displayName: string
  - createdAt: timestamp
  - lastLoginAt: timestamp

- users/{uid}/days/{yyyy-mm-dd}
  - date: string (yyyy-mm-dd)
  - createdAt: timestamp
  - updatedAt: timestamp
  - stats:
    - totalCount: number
    - doneCount: number

- users/{uid}/days/{yyyy-mm-dd}/items/{itemId}
  - text: string
  - done: boolean
  - order: number (정렬용)
  - createdAt: timestamp
  - updatedAt: timestamp
  - doneAt: timestamp | null
  - note: string | null (선택)
  - tags: string[] (선택)
  - priority: "low"|"mid"|"high" (선택)

- users/{uid}/templates/{templateId} (선택)
  - name: string
  - items: { text, order, priority? }[]
  - updatedAt: timestamp

### 3.2 정렬 규칙
- 기본: done=false 먼저 + order 오름차순
- 완료 항목은 “완료 섹션”으로 이동(접기 지원)
- 드래그 정렬(선택) 시 order 재계산

---

## 4. 보안 / “나만 사용” 장치 (필수)
### 4.1 인증 방식
- Firebase Auth **Google Provider** 사용
- 로그인 필수(비로그인 접근 시 로그인 페이지로 리다이렉트)

### 4.2 allowlist (필수)
- 특정 이메일만 접근 허용
- 구현 방법(기본안):
  - 환경변수 `ALLOWED_EMAILS="a@b.com,c@d.com"`
  - 로그인 성공 후 email 확인 → 미허용이면 즉시 signOut + 접근 차단 화면 표시

### 4.3 Firestore Security Rules (필수)
- users/{uid}/... 경로는 **request.auth.uid == uid** 인 경우만 read/write 허용
- allowlist 체크는 앱에서 1차, Rules에서 2차(가능하면 2차도 적용)
  - Rules에서 email allowlist를 완벽히 하려면 커스텀 클레임/서버 설정이 필요함
  - MVP에서는:
    - Rules: uid 기반 보호(필수)
    - App: email allowlist 차단(필수)
  - (선택 고급) Cloud Functions로 custom claims 세팅 후 rules에서 claims 검사

---

## 5. UI 디테일 요구사항 (트렌디/직관)
- 라이트/다크 모드 지원(토글 or 시스템 자동)
- Typography:
  - 헤더는 크게, 본문은 읽기 좋은 크기
- 컴포넌트:
  - 체크박스는 눌렀을 때 촉감 있는 애니메이션(미세 scale/opacity 정도)
  - 입력창은 Notion처럼 깔끔하게
- Empty State:
  - 오늘 항목이 없으면 “오늘 뭐 해볼까?” 같은 가벼운 안내
- 접근성:
  - 키보드만으로 추가/완료 가능(Enter, Space, Tab)
- 성능:
  - Today 화면은 초기 로드가 매우 빨라야 함(불필요한 리렌더/과한 애니메이션 금지)

---

## 6. 주요 기능 상세 (MVP 범위)
### 6.1 체크리스트 CRUD
- 생성: Today 화면 input에서 Enter로 생성
- 조회: 오늘/선택 날짜의 리스트 조회
- 수정: 항목 텍스트 인라인 수정(더블클릭 or edit 버튼)
- 완료: 체크 토글
- 삭제: hover 시 메뉴(…)
- (선택) undo toast (삭제/완료 직후 3~5초)

### 6.2 날짜 이동
- 상단에 날짜 네비게이션:
  - “오늘”, “이전”, “다음”, 달력 아이콘
- 날짜 변경 시 해당 day 문서 없으면 자동 생성

### 6.3 동기화
- Firestore 실시간 구독(onSnapshot) 기반
- optimistic update 적용 가능하면 적용

---

## 7. 프로젝트 구조 (권장)
- /app
  - /(auth)/login
  - /(app)/today
  - /(app)/history
  - /(app)/settings
- /components (ui + feature)
- /lib
  - firebase/client.ts
  - auth/guard.ts
  - utils/date.ts
- /styles

---

## 8. 환경변수 (Vercel)
- Firebase client env:
  - NEXT_PUBLIC_FIREBASE_API_KEY=...
  - NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
  - NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
  - NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
  - NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
  - NEXT_PUBLIC_FIREBASE_APP_ID=...
- Access control:
  - ALLOWED_EMAILS="myemail@gmail.com"

---

## 9. 배포 절차 (Vercel)
1) GitHub repo 연결
2) Vercel 프로젝트 생성
3) 환경변수 설정
4) 빌드/배포 성공 확인
5) Firebase 콘솔에서 Auth 도메인에 Vercel 도메인 추가(Authorized domains)

---

## 10. 완료 기준 (Acceptance Criteria)
- [필수] Google 로그인 없이는 앱 사용 불가
- [필수] allowlist에 없는 계정은 로그인해도 사용 불가
- [필수] Today에서 항목 추가/완료/수정/삭제가 직관적이고 빠르게 동작
- [필수] 날짜 이동 및 과거 기록 조회 가능
- [필수] Firestore Rules로 사용자 데이터 분리 보장
- [필수] 라이트/다크 모드 모두 “깔끔하고 최신 트렌드”로 보일 것
- [필수] Vercel 배포 후 실제 동작

---

## 11. 작업 순서 (권장)
1) Next.js 초기 세팅 + Tailwind + shadcn/ui
2) Firebase client 연결 + Auth(구글 로그인)
3) 라우팅/가드(로그인 필수, allowlist)
4) Firestore 모델 구현 (day/items)
5) Today 화면 MVP (추가/완료/리스트)
6) History 화면 (날짜 선택 → 조회)
7) Settings 화면 (계정/allowlist 상태)
8) UI polish (애니메이션/빈상태/키보드 UX)
9) Firestore Rules 적용
10) Vercel 배포 및 도메인 설정

---

## 12. 구현 시 주의사항
- “나만 사용”이 목적이므로 복잡한 다중 사용자 기능은 금지
- 과한 기능(태그/우선순위/드래그정렬)은 MVP 이후 옵션 처리
- 데이터 유실 방지: 삭제는 confirm 또는 undo 제공(둘 중 하나는 필수 권장)
- 날짜 키는 반드시 yyyy-mm-dd로 통일(타임존 이슈 방지)

---
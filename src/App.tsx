import { Boxes, CalendarDays, Check, ClipboardList, Share2, Truck, Wallet } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

type HomeType = "studio" | "apartment" | "family";
type PackState = "none" | "half" | "ready";

type FormState = {
  moveDate: string;
  homeType: HomeType;
  packState: PackState;
  distance: number;
  hasElevator: boolean;
  largeItems: number;
};

type TimelineItem = {
  label: string;
  tasks: string[];
};

const today = new Date();
const defaultDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 21)
  .toISOString()
  .slice(0, 10);

const initialForm: FormState = {
  moveDate: defaultDate,
  homeType: "studio",
  packState: "none",
  distance: 15,
  hasElevator: true,
  largeItems: 3,
};

const homeLabels: Record<HomeType, string> = {
  studio: "원룸/오피스텔",
  apartment: "아파트/빌라",
  family: "가족 이사",
};

const packLabels: Record<PackState, string> = {
  none: "아직 시작 전",
  half: "절반 정도 완료",
  ready: "거의 완료",
};

const money = new Intl.NumberFormat("ko-KR");

function daysUntil(dateText: string) {
  const target = new Date(`${dateText}T00:00:00`);
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.ceil((target.getTime() - base.getTime()) / 86400000);
}

function estimateCost(form: FormState) {
  const base = form.homeType === "studio" ? 180000 : form.homeType === "apartment" ? 420000 : 650000;
  const distanceCost = Math.max(0, form.distance - 10) * 4500;
  const largeItemCost = form.largeItems * 18000;
  const elevatorCost = form.hasElevator ? 0 : 60000;
  const packCost = form.packState === "none" ? 70000 : form.packState === "half" ? 30000 : 0;
  return Math.round((base + distanceCost + largeItemCost + elevatorCost + packCost) / 10000) * 10000;
}

function buildTimeline(form: FormState): TimelineItem[] {
  const baseTasks = [
    {
      label: "D-30 ~ D-21",
      tasks: ["이사 날짜 확정", "이사업체 견적 2~3곳 비교", "버릴 가구와 가전 목록 작성"],
    },
    {
      label: "D-20 ~ D-14",
      tasks: ["주소 변경 필요한 서비스 확인", "관리비/공과금 정산 일정 체크", "포장 박스와 테이프 준비"],
    },
    {
      label: "D-13 ~ D-7",
      tasks: ["계절 옷과 덜 쓰는 물건 먼저 포장", "냉장고 식재료 줄이기", "인터넷 이전 설치 예약"],
    },
    {
      label: "D-6 ~ D-1",
      tasks: ["귀중품과 계약서 별도 보관", "분리수거와 폐기물 배출", "이사 당일 동선과 주차 위치 확인"],
    },
    {
      label: "이사 당일",
      tasks: ["짐 반출 전 사진 기록", "계량기 확인", "새 집 파손/오염 상태 확인 후 사진 보관"],
    },
  ];

  const extraTasks: string[] = [];
  if (form.homeType !== "studio") extraTasks.push("엘리베이터 예약 또는 사다리차 가능 여부 확인");
  if (!form.hasElevator) extraTasks.push("계단 운반 추가 비용을 견적서에 명확히 적기");
  if (form.largeItems >= 5) extraTasks.push("큰 짐 치수와 분해 가능 여부를 기사님께 미리 공유");
  if (form.packState === "none") extraTasks.push("하루 30분씩 방 하나 단위로 포장 시작");

  return baseTasks.map((item, index) =>
    index === 1 ? { ...item, tasks: [...item.tasks, ...extraTasks] } : item,
  );
}

function buildChecklist(form: FormState) {
  const items = [
    "신분증, 계약서, 도장 또는 서명 도구",
    "휴대폰 충전기와 보조배터리",
    "이사 당일 입을 편한 옷과 장갑",
    "화장지, 물티슈, 쓰레기봉투",
    "청소도구와 간단한 공구",
    "첫날 바로 쓸 세면도구와 수건",
  ];

  if (form.homeType === "studio") items.push("원룸 옵션 가전 상태 사진");
  if (form.homeType !== "studio") items.push("가구 배치 간단 스케치");
  if (!form.hasElevator) items.push("계단 운반 동선 확인");
  if (form.largeItems > 0) items.push("큰 짐 분해용 드라이버 또는 육각렌치");
  return items;
}

function App() {
  const [form, setForm] = useState<FormState>(() => {
    const saved = localStorage.getItem("movefit-form");
    return saved ? { ...initialForm, ...JSON.parse(saved) } : initialForm;
  });
  const [copied, setCopied] = useState(false);

  const dayCount = useMemo(() => daysUntil(form.moveDate), [form.moveDate]);
  const cost = useMemo(() => estimateCost(form), [form]);
  const timeline = useMemo(() => buildTimeline(form), [form]);
  const checklist = useMemo(() => buildChecklist(form), [form]);
  const urgency = dayCount < 0 ? "past" : dayCount <= 7 ? "urgent" : dayCount <= 21 ? "soon" : "ready";

  function update(next: Partial<FormState>) {
    const merged = { ...form, ...next };
    setForm(merged);
    localStorage.setItem("movefit-form", JSON.stringify(merged));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function share() {
    const text = `이사핏 결과: ${homeLabels[form.homeType]} 이사까지 ${
      dayCount >= 0 ? `${dayCount}일 남았고` : `${Math.abs(dayCount)}일 지났고`
    }, 예상 비용은 약 ${money.format(cost)}원입니다.`;
    if (navigator.share) {
      await navigator.share({ title: "이사핏 체크리스트", text, url: location.href });
      return;
    }
    await navigator.clipboard.writeText(`${text} ${location.href}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main>
      <section className="hero">
        <nav className="topbar" aria-label="주요 메뉴">
          <a className="brand" href="/">
            <Truck size={22} aria-hidden="true" />
            이사핏
          </a>
          <a className="nav-link" href="#faq">FAQ</a>
        </nav>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">이사 준비 체크리스트 생성기</p>
            <h1>이사 날짜만 넣으면 준비 순서가 보입니다.</h1>
            <p>원룸 이사부터 가족 이사까지, 남은 날짜에 맞춰 준비 타임라인과 체크리스트를 바로 생성하세요.</p>
          </div>

          <form className="planner" onSubmit={submit} aria-label="이사 체크리스트 생성 폼">
            <label>
              이사 예정일
              <input type="date" value={form.moveDate} onChange={(event) => update({ moveDate: event.target.value })} />
            </label>
            <label>
              집 형태
              <select value={form.homeType} onChange={(event) => update({ homeType: event.target.value as HomeType })}>
                <option value="studio">원룸/오피스텔</option>
                <option value="apartment">아파트/빌라</option>
                <option value="family">가족 이사</option>
              </select>
            </label>
            <label>
              포장 상태
              <select value={form.packState} onChange={(event) => update({ packState: event.target.value as PackState })}>
                <option value="none">아직 시작 전</option>
                <option value="half">절반 정도 완료</option>
                <option value="ready">거의 완료</option>
              </select>
            </label>
            <label>
              이동 거리(km)
              <input
                type="number"
                min="1"
                max="200"
                value={form.distance}
                onChange={(event) => update({ distance: Number(event.target.value) })}
              />
            </label>
            <label>
              큰 짐 개수
              <input
                type="number"
                min="0"
                max="30"
                value={form.largeItems}
                onChange={(event) => update({ largeItems: Number(event.target.value) })}
              />
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={form.hasElevator}
                onChange={(event) => update({ hasElevator: event.target.checked })}
              />
              엘리베이터 있음
            </label>
            <button className="primary" type="submit">
              <ClipboardList size={18} aria-hidden="true" />
              체크리스트 만들기
            </button>
          </form>
        </div>
      </section>

      <section className="result-band" id="result">
        <div className={`summary ${urgency}`}>
          <div>
            <p className="eyebrow">이사까지</p>
            <strong>{dayCount >= 0 ? `D-${dayCount}` : `D+${Math.abs(dayCount)}`}</strong>
            <span>{homeLabels[form.homeType]} · {packLabels[form.packState]}</span>
          </div>
          <div>
            <p className="eyebrow">예상 비용</p>
            <strong>약 {money.format(cost)}원</strong>
            <span>거리, 큰 짐, 엘리베이터 여부를 반영한 참고용 추정치입니다.</span>
          </div>
          <button className="share" type="button" onClick={share}>
            <Share2 size={18} aria-hidden="true" />
            {copied ? "복사됨" : "공유"}
          </button>
        </div>
      </section>

      <section className="timeline-section">
        <div className="section-title">
          <CalendarDays size={22} aria-hidden="true" />
          <h2>날짜별 준비 타임라인</h2>
        </div>
        <div className="timeline">
          {timeline.map((item) => (
            <article key={item.label}>
              <h3>{item.label}</h3>
              <ul>
                {item.tasks.map((task) => (
                  <li key={task}>
                    <Check size={17} aria-hidden="true" />
                    {task}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="check-section">
        <div>
          <div className="section-title">
            <Boxes size={22} aria-hidden="true" />
            <h2>당일 필수 체크리스트</h2>
          </div>
          <ul className="checklist">
            {checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <aside className="ad-slot" aria-label="광고 영역">
          <span>AdSense 준비 영역</span>
          <p>체크리스트 확인 뒤 자연스럽게 노출되는 반응형 광고 위치입니다.</p>
        </aside>
      </section>

      <section className="cta">
        <div>
          <p className="eyebrow">수익화 실험 CTA</p>
          <h2>이사업체, 포장재, 청소 제휴를 연결하기 좋은 자리</h2>
          <p>견적 비교, 입주청소, 포장박스 제휴 링크나 문의 버튼을 붙일 수 있습니다.</p>
        </div>
        <a href="mailto:hello@example.com?subject=이사핏 제휴 문의">
          <Wallet size={18} aria-hidden="true" />
          제휴 문의
        </a>
      </section>

      <section className="faq" id="faq">
        <h2>자주 묻는 질문</h2>
        <details>
          <summary>이사 비용은 실제 견적인가요?</summary>
          <p>아니요. 집 형태, 거리, 큰 짐 수, 엘리베이터 여부를 바탕으로 만든 참고용 추정치입니다.</p>
        </details>
        <details>
          <summary>입력한 정보가 서버에 저장되나요?</summary>
          <p>아니요. 입력값은 편의를 위해 현재 브라우저 localStorage에만 저장됩니다.</p>
        </details>
        <details>
          <summary>원룸 이사에도 쓸 수 있나요?</summary>
          <p>네. 원룸, 오피스텔, 아파트, 가족 이사까지 가볍게 준비 순서를 점검할 수 있습니다.</p>
        </details>
      </section>
    </main>
  );
}

export default App;

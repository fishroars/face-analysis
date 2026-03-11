import { useState, useRef, useCallback } from "react";

const API_URL = "https://api.anthropic.com/v1/messages";

// ─── MD CODES REFERENCE DATABASE ──────────────────────────────────────────
// Source: de Maio M. (2020). MD Codes™: A Methodological Approach to Facial
// Aesthetic Treatment with Injectable Hyaluronic Acid Fillers.
// Aesthetic Plastic Surgery. DOI: 10.1007/s00266-020-01762-7
// ──────────────────────────────────────────────────────────────────────────
const MD_CODES_DB = {
  Ck1: { area:"Cheek", nameKo:"광대 아치 (Zygomatic Arch)",      desc:"측면 리프팅 벡터 핵심 시작점 · 미드페이스 파운데이션의 필수 첫 포인트",    phase:"foundation", alertLevel:"standard", product:"Voluma / Juvederm Ultra Plus", volume:"0.8–1.2ml" },
  Ck2: { area:"Cheek", nameKo:"광대 융기 (Zygomatic Eminence)",   desc:"광대뼈 앞쪽 돌출부 볼륨 · 중안부 구조 강화 · 젊음-매력 인상 핵심",        phase:"foundation", alertLevel:"standard", product:"Voluma",                     volume:"0.5–1.0ml" },
  Ck3: { area:"Cheek", nameKo:"전내측 볼 (Anteromedial Cheek)",   desc:"딥 말라 지방패드(DMFP) + SOOF 레이어 · 볼 중앙 볼륨 복원",               phase:"foundation", alertLevel:"standard", product:"Voluma / Volift",           volume:"0.5–1.0ml" },
  Ck4: { area:"Cheek", nameKo:"측하부 볼 (Lateral Lower Cheek)",  desc:"이하선 영역 · 두 번째 측면 리프팅 벡터 · Ck1과 함께 파운데이션 확립",       phase:"foundation", alertLevel:"standard", product:"Voluma",                     volume:"0.5–0.8ml" },
  Ck5: { area:"Cheek", nameKo:"서브말라 (Submalar Hollow)",       desc:"광대 아래 오목부 교정 · 볼 처짐 개선 · 낮은 볼 정의",                      phase:"contour",    alertLevel:"standard", product:"Volift",                      volume:"0.3–0.5ml" },
  T1:  { area:"Temple",nameKo:"전방 관자놀이 (Anterior Temple)",  desc:"관자놀이 함몰 교정 · 상안부 윤곽 완성 · 피로감 인상 개선",                  phase:"contour",    alertLevel:"alert",    product:"Voluma",                     volume:"0.5–1.0ml" },
  T2:  { area:"Temple",nameKo:"후방 관자놀이 (Posterior Temple)", desc:"후방 측두부 함몰 교정 · 얼굴 폭 균형",                                      phase:"contour",    alertLevel:"alert",    product:"Voluma",                     volume:"0.3–0.8ml" },
  Tt1: { area:"Tear Trough", nameKo:"중앙 눈물고랑 (Central Infraorbital)",  desc:"중앙 눈밑 다크서클/꺼짐 · 피로감 개선의 핵심 포인트 · lessTired 방정식 필수", phase:"refinement", alertLevel:"alert", product:"Volbella / Belotero", volume:"0.2–0.4ml" },
  Tt2: { area:"Tear Trough", nameKo:"측방 눈물고랑 (Lateral Infraorbital)",  desc:"눈밑 외측 꺼짐 · 애교살과 연결부 교정",                            phase:"refinement", alertLevel:"alert",    product:"Volbella",                   volume:"0.1–0.3ml" },
  Tt3: { area:"Tear Trough", nameKo:"내측 눈물고랑 (Medial Infraorbital)",   desc:"눈밑 내측 꺼짐 · 눈-코 경계부 음영 제거",                          phase:"refinement", alertLevel:"alert",    product:"Volbella",                   volume:"0.1–0.2ml" },
  C1:  { area:"Chin",  nameKo:"턱 순악각 (Labiomental Angle)",   desc:"아랫입술~턱 각도 교정 · 하안면 황금비율 수직축 개선",                       phase:"contour",    alertLevel:"standard", product:"Volux / Voluma",             volume:"0.5–1.0ml" },
  C2:  { area:"Chin",  nameKo:"턱끝 높이 (Chin Apex)",           desc:"턱 수직 높이 증대 · 황금비율 수직축 직접 교정 · 전반적 안면 비율 개선",       phase:"contour",    alertLevel:"standard", product:"Volux",                       volume:"0.5–1.0ml" },
  C5:  { area:"Chin",  nameKo:"턱 너비 (Chin Width)",            desc:"턱 측면 돌출 · 남성적/여성적 윤곽 조형",                                     phase:"contour",    alertLevel:"standard", product:"Volux",                       volume:"0.3–0.5ml" },
  C6:  { area:"Chin",  nameKo:"측방 턱 (Lateral Chin)",          desc:"턱 측면부 · 전조 영역 마무리 · 하안면 라인 완성",                           phase:"contour",    alertLevel:"standard", product:"Volux / Voluma",             volume:"0.3–0.5ml" },
  Jw1: { area:"Jawline", nameKo:"하악각 (Jaw Angle)",            desc:"턱 각도 재형성 · 얼굴형 윤곽 교정의 핵심 포인트 · 남성성/여성성 조절",       phase:"contour",    alertLevel:"alert",    product:"Volux",                       volume:"0.5–1.0ml" },
  Jw3: { area:"Jawline", nameKo:"하악 바디 (Mandible Body)",     desc:"하악 측면 라인 강화 · 샤프한 턱선 형성",                                    phase:"contour",    alertLevel:"standard", product:"Volux / Voluma",             volume:"0.5–0.8ml" },
  Jw4: { area:"Jawline", nameKo:"전방 하악 (Anterior Mandible)", desc:"턱 앞쪽 라인 · 전조울 교정 · 하안면 앞쪽 윤곽",                            phase:"contour",    alertLevel:"standard", product:"Voluma",                     volume:"0.3–0.6ml" },
  Jw5: { area:"Jawline", nameKo:"조울/프리조울 (Jowl/Prejowl)",  desc:"조울 부위 교정 · 하안면 처짐 개선 · lessSad 방정식 포함",                  phase:"contour",    alertLevel:"standard", product:"Voluma / Volift",           volume:"0.3–0.5ml" },
  Lp1: { area:"Lip",   nameKo:"윗입술 볼륨 (Upper Lip Body)",    desc:"큐피드 보우 강화 · 상순 볼륨 복원 · 상하비율 1:1.6 교정",                  phase:"refinement", alertLevel:"standard", product:"Volbella / Volift",         volume:"0.3–0.5ml" },
  Lp2: { area:"Lip",   nameKo:"아랫입술 볼륨 (Lower Lip Body)",  desc:"하순 볼륨 · 상하 비율 균형",                                                phase:"refinement", alertLevel:"standard", product:"Volbella",                   volume:"0.2–0.4ml" },
  Lp3: { area:"Lip",   nameKo:"구순 경계선 (Vermilion Border)",  desc:"입술 윤곽선 선명도 향상 · 큐피드 보우 정의",                               phase:"refinement", alertLevel:"standard", product:"Volbella",                   volume:"0.2–0.3ml" },
  Lp6: { area:"Lip",   nameKo:"구각부 (Oral Commissure)",        desc:"입꼬리 리프트 · 신뢰성·접근성 인상 직결 핵심 포인트 (Oosterhof 2008)",       phase:"refinement", alertLevel:"standard", product:"Volbella / Volift",         volume:"0.1–0.3ml" },
  NL1: { area:"Nasolabial", nameKo:"상부 팔자주름 (Upper NLF)",  desc:"상부 팔자주름 · 볼 처짐과 연동 · 가장 먼저 눈에 띄는 부위",               phase:"refinement", alertLevel:"standard", product:"Volift",                     volume:"0.3–0.6ml" },
  NL2: { area:"Nasolabial", nameKo:"중앙 팔자주름 (Central NLF)",desc:"팔자주름 중앙부 · 가장 흔한 환자 불만족 부위",                              phase:"refinement", alertLevel:"standard", product:"Volift",                     volume:"0.3–0.6ml" },
  NL3: { area:"Nasolabial", nameKo:"하부 팔자주름 (Lower NLF)",  desc:"팔자주름 하단 · 구각 연결부 · M1과 연계",                                  phase:"refinement", alertLevel:"standard", product:"Volift",                     volume:"0.2–0.4ml" },
  E1:  { area:"Eyebrow", nameKo:"눈썹 내측 (Medial Brow)",       desc:"내측 눈썹 볼륨 · 미간 직상부 · lessTired 방정식 포함",                     phase:"refinement", alertLevel:"alert",    product:"Volbella",                   volume:"0.1–0.2ml" },
  E2:  { area:"Eyebrow", nameKo:"눈썹 중앙 (Central Brow)",      desc:"눈썹 아치 지지 · 눈 크기 인식 개선 · 눈썹 위치 최적화",                   phase:"refinement", alertLevel:"alert",    product:"Volbella",                   volume:"0.1–0.2ml" },
  E3:  { area:"Eyebrow", nameKo:"눈썹 외측 (Lateral Brow)",      desc:"외측 눈썹 꼬리 리프트 · 상안면 전체 리프팅 효과",                          phase:"refinement", alertLevel:"alert",    product:"Volbella",                   volume:"0.1–0.2ml" },
  M1:  { area:"Marionette", nameKo:"마리오네트 상부 (Upper Marionette)", desc:"마리오네트 라인 상단 · 슬픔 인상 교정 핵심 · lessSad 방정식",        phase:"refinement", alertLevel:"standard", product:"Volift",                     volume:"0.2–0.4ml" },
  M2:  { area:"Marionette", nameKo:"마리오네트 하부 (Lower Marionette)", desc:"마리오네트 라인 하단 · 하안면 처짐 연장선",                          phase:"refinement", alertLevel:"standard", product:"Volift",                     volume:"0.2–0.3ml" },
  G1:  { area:"Glabella", nameKo:"미간 중앙 (Central Glabella)", desc:"미간 주름 · 화남 인상 교정 · 보톡스와 병행 권장",                          phase:"refinement", alertLevel:"alert",    product:"Volbella (소량) + BoNT/A",  volume:"0.1–0.2ml" },
  N1:  { area:"Nose",  nameKo:"코 브릿지 (Nasal Bridge)",        desc:"코 등 높이 · 수평 황금비율 간접 교정 · 눈간격 인식 개선",                  phase:"refinement", alertLevel:"alert",    product:"Voluma / Volift",           volume:"0.3–0.5ml" },
  N2:  { area:"Nose",  nameKo:"코 끝 (Nasal Tip)",              desc:"코끝 돌출 · 코끝 들림 교정 · 코 전체 비율 마무리",                          phase:"refinement", alertLevel:"alert",    product:"Volbella",                   volume:"0.1–0.3ml" },
};

const PILLAR_COLOR = { foundation:"#7c3aed", contour:"#0ea5e9", refinement:"#10b981" };
const PILLAR_KO    = { foundation:"파운데이션", contour:"윤곽 교정", refinement:"정밀 교정" };
const EMOTION_ICON = { tired:"😴", sad:"😔", angry:"😠", saggy:"😞" };
const EMOTION_KO   = { tired:"피로감", sad:"슬픔", angry:"화남", saggy:"처짐" };

const ANALYSIS_PROMPT = `You are a specialized AI facial analysis system for a professional plastic surgery clinic. Analyze the uploaded face image using two frameworks:

FRAMEWORK 1 — FACIAL PERCEPTION RESEARCH:
1. Willis & Todorov (2006): Score trustworthiness, competence, attractiveness, approachability (0–100)
2. Oosterhof & Todorov (2008): Two axes — Trustworthiness (mouth corner angle) + Dominance (jaw width, brow)
3. Sutherland et al. (2013): Three axes — Approachability, Dominance, Youthful-Attractiveness
4. Zebrowitz (1997): Babyface index 0–100 (eye ratio, chin position)
5. Vernon et al. (2014): Key physical ratios including eye distance (ideal 46%), eye-to-mouth (ideal 36%), lip ratio (ideal 1:1.6), jaw width, symmetry, mouth corner angle
6. Pallett et al. (2010): Golden ratios vertical 36%, horizontal 46%

FRAMEWORK 2 — MD CODES™ SYSTEM (de Maio, 2020, Aesthetic Plastic Surgery):
The MD Codes system divides the face into 13 areas with a 3-pillar treatment approach.

PILLAR 1 — FOUNDATION (always start with midface lateral lifting vectors):
Ck1 (zygomatic arch), Ck2 (zygomatic eminence), Ck3 (anteromedial cheek/DMFP/SOOF), Ck4 (lateral lower cheek), Ck5 (submalar hollow)

PILLAR 2 — CONTOUR (upper + lower face):
T1 (anterior temple), T2 (posterior temple), C1 (chin labiomental angle), C2 (chin apex), C5/C6 (lateral chin), Jw1 (jaw angle), Jw3 (mandible body), Jw4 (anterior mandible), Jw5 (prejowl/jowl)

PILLAR 3 — REFINEMENT:
Tt1/Tt2/Tt3 (tear troughs), Lp1/Lp2/Lp3/Lp6 (lips/commissure), NL1/NL2/NL3 (nasolabial folds), E1/E2/E3 (eyebrows), M1/M2 (marionette), G1 (glabella), N1/N2 (nose)

EMOTIONAL ATTRIBUTE EQUATIONS (de Maio 2020):
- "Younger": Ck1+Ck2+Ck3+Ck4+Tt1+Tt2+Tt3+Lp1+Lp2+Lp3+Lp6+Jw1+Jw4+C1+C2
- "Less tired": E1+E2+E3+T1+T2+Ck1+Ck2+Ck3+Ck4+Tt1+Tt2+Tt3+G1
- "Less sad": Lp6+M1+M2+NL1+NL2+NL3+C1+Jw4+Jw5
- "Less angry": G1+E1+E2+E3+NL1
- "More feminine": Ck2+Ck3+T1+Tt1+Lp1+Lp2+Lp3+Lp6+C2+E2+E3
- "More masculine": Ck1+Ck4+Jw1+Jw3+C1+C2+C5
- "Slimmer": T1+Ck1+Ck4+Jw1+Jw3+C1+C2+C6
- "More seductive": Ck2+Ck3+Lp1+Lp2+Lp3+Lp6+Tt1+E2+E3+C2

Carefully assess the face image and determine which MD Code areas show deficiency. Assign severity: none, mild, moderate, severe.
Determine the top unfavorable emotional attributes visible (tired, sad, angry, saggy).
Select the best-matching emotional equations.
Create a prioritized 3-pillar treatment plan.

Return ONLY valid JSON, no markdown, no other text:
{
  "patientSummary": { "overallScore": 74, "faceShape": "Oval", "skinTone": "Medium", "ageEstimate": "30–35", "gender": "Female", "primaryConcern": "Tired and slightly sad appearance" },
  "impressionScores": { "trustworthiness": 68, "dominance": 42, "youthfulAttractiveness": 72, "competence": 70, "approachability": 65 },
  "babyfaceIndex": { "score": 48, "level": "Medium", "description": "보통 수준의 동안 지수. 눈이 상대적으로 크고 턱이 적당히 뾰족한 특징이 있습니다." },
  "goldenRatios": {
    "verticalRatio":   { "current": 33.5, "ideal": 36.0, "deviation": -2.5, "grade": "B" },
    "horizontalRatio": { "current": 43.8, "ideal": 46.0, "deviation": -2.2, "grade": "B" },
    "facialSymmetry":  { "current": 85, "ideal": 95, "deviation": -10, "grade": "B-" }
  },
  "vernonMeasurements": [
    { "name": "Eye Distance Ratio",  "nameKo": "눈간격 비율",    "current": 43.8, "ideal": 46.0, "unit": "%",    "grade": "B",  "fillerArea": "N1",      "fillerAreaKo": "코 브릿지 (N1)" },
    { "name": "Eye-to-Mouth Ratio",  "nameKo": "눈-입 비율",     "current": 33.5, "ideal": 36.0, "unit": "%",    "grade": "B",  "fillerArea": "C1+C2",   "fillerAreaKo": "턱끝 (C1+C2)" },
    { "name": "Mouth Corner Angle",  "nameKo": "입꼬리 각도",     "current": -4,   "ideal": 2,    "unit": "°",    "grade": "C",  "fillerArea": "Lp6",     "fillerAreaKo": "구각부 (Lp6)" },
    { "name": "Jaw Width Ratio",     "nameKo": "턱 너비 비율",   "current": 66,   "ideal": 65,   "unit": "%",    "grade": "A-", "fillerArea": null,      "fillerAreaKo": null },
    { "name": "Lip Volume Ratio",    "nameKo": "상하 입술 비율", "current": 1.1,  "ideal": 1.6,  "unit": "ratio","grade": "C",  "fillerArea": "Lp1+Lp3","fillerAreaKo": "윗입술 (Lp1+Lp3)" },
    { "name": "Facial Symmetry",     "nameKo": "안면 대칭도",     "current": 85,   "ideal": 95,   "unit": "%",    "grade": "B-", "fillerArea": null,      "fillerAreaKo": null }
  ],
  "mdCodesAnalysis": {
    "unfavorableAttributes": ["tired","sad"],
    "recommendedEquations": [
      { "key": "lessTired",  "labelKo": "덜 피곤해 보이기", "matchScore": 88, "primaryCodes": ["Tt1","Tt2","T1","Ck1","Ck3"], "rationale": "눈 밑 꺼짐과 관자놀이 함몰이 주요 피로감 원인입니다." },
      { "key": "lessSad",    "labelKo": "덜 슬퍼 보이기",   "matchScore": 75, "primaryCodes": ["Lp6","NL1","NL2","C1"],       "rationale": "입꼬리 하강과 팔자주름이 슬픔 인상을 유발합니다." }
    ],
    "codeAssessments": [
      { "code": "Ck1", "severity": "mild",     "emotionalImpact": "saggy",  "pillar": "foundation", "priority": 1 },
      { "code": "Ck3", "severity": "moderate", "emotionalImpact": "tired",  "pillar": "foundation", "priority": 2 },
      { "code": "T1",  "severity": "mild",     "emotionalImpact": "tired",  "pillar": "contour",    "priority": 3 },
      { "code": "Tt1", "severity": "moderate", "emotionalImpact": "tired",  "pillar": "refinement", "priority": 4 },
      { "code": "Tt2", "severity": "mild",     "emotionalImpact": "tired",  "pillar": "refinement", "priority": 5 },
      { "code": "Lp6", "severity": "moderate", "emotionalImpact": "sad",    "pillar": "refinement", "priority": 6 },
      { "code": "Lp1", "severity": "mild",     "emotionalImpact": "sad",    "pillar": "refinement", "priority": 7 },
      { "code": "NL2", "severity": "mild",     "emotionalImpact": "sad",    "pillar": "refinement", "priority": 8 },
      { "code": "C2",  "severity": "mild",     "emotionalImpact": "saggy",  "pillar": "contour",    "priority": 9 }
    ],
    "treatmentPlan": {
      "totalEstimatedVolume": "8–11ml",
      "sessions": 2,
      "pillars": [
        { "phase": "foundation", "phaseKo": "파운데이션",  "step": 1, "codes": ["Ck1","Ck3","Ck4"], "volume": "3–4ml", "rationale": "미드페이스 구조 확립 · 측면 리프팅 벡터(Ck1) 설정. 항상 Ck1부터 시작해야 합니다." },
        { "phase": "contour",    "phaseKo": "윤곽 교정",   "step": 2, "codes": ["T1","C1","C2"],    "volume": "2–3ml", "rationale": "관자놀이 채움(T1)으로 상안부 윤곽 + 턱 비율 교정(C1+C2)으로 황금비율 접근." },
        { "phase": "refinement", "phaseKo": "정밀 교정",   "step": 3, "codes": ["Tt1","Tt2","Lp6","Lp1","NL2"], "volume": "2–3ml", "rationale": "눈밑 피로감 교정(Tt1+Tt2) + 입꼬리 리프트(Lp6)로 신뢰성·감성 인상 마무리." }
      ]
    }
  },
  "fillerRecommendations": [
    { "rank": 1, "area": "Tear Trough (Tt1+Tt2)",       "areaKo": "눈물고랑 교정",       "mdCodes": ["Tt1","Tt2"],  "impactKo": "피로감 해소 · 신뢰성 대폭 향상",   "product": "Volbella (Hyaluronic Acid Soft)", "productKo": "볼벨라 (소프트 HA)", "volume": "0.4–0.6ml", "priority": "High",   "pillar": "refinement", "rationaleKo": "눈밑 꺼짐은 피로해 보이는 인상의 가장 큰 원인입니다 (lessTired 방정식 핵심). Tt1→Tt2→Tt3 순 중앙부터 접근." },
    { "rank": 2, "area": "Oral Commissure (Lp6)",        "areaKo": "입꼬리 리프트",       "mdCodes": ["Lp6"],        "impactKo": "슬픔 인상 제거 · 신뢰성 핵심 향상", "product": "Volbella / Volift (Soft HA)",     "productKo": "볼벨라/볼리프트 (소프트 HA)", "volume": "0.2–0.4ml", "priority": "High",   "pillar": "refinement", "rationaleKo": "입꼬리 각도는 신뢰성 인상의 핵심 결정 요소 (Oosterhof 2008). lessSad 방정식 시작점." },
    { "rank": 3, "area": "Midface Foundation (Ck1+Ck3)", "areaKo": "미드페이스 파운데이션","mdCodes": ["Ck1","Ck3"], "impactKo": "볼 처짐 개선 · 전체 구조 리프팅", "product": "Voluma (Firm HA)",               "productKo": "볼루마 (펌 HA)", "volume": "1.5–2.0ml",  "priority": "High",   "pillar": "foundation", "rationaleKo": "MD Codes 치료는 항상 Ck1(측면 리프팅 벡터)부터 시작. 파운데이션이 이후 모든 단계 효과를 극대화합니다." }
  ],
  "researchInsights": [
    { "study": "Willis & Todorov (2006)", "findingKo": "첫인상은 0.1초에 형성됩니다. 신뢰성이 가장 빠르게 판단됩니다.", "relevance": "입꼬리(Lp6)와 눈물고랑(Tt1) 교정이 즉각적인 인상 변화에 가장 효과적." },
    { "study": "de Maio (2020) MD Codes™", "findingKo": "파운데이션→윤곽→정밀 교정 순서가 최적 결과를 보장합니다.", "relevance": "치료 순서: Ck1+Ck4 → T1/C계열 → Tt/Lp계열이 원칙." },
    { "study": "Pallett et al. (2010)", "findingKo": "수직 36%, 수평 46% 황금비율이 매력 인식의 기준점입니다.", "relevance": "C2(턱끝)와 N1(코 브릿지)로 수직·수평 비율 동시 교정 가능." }
  ]
}`;

// ─── Helpers ───────────────────────────────────────────────────────────────
const gradeColor = g => { if (!g) return "#94a3b8"; const c = g[0]; return c==="S"?"#a855f7":c==="A"?"#0ea5e9":c==="B"?"#10b981":c==="C"?"#f59e0b":"#ef4444"; };
const sevColor   = s => s==="severe"?"#ef4444":s==="moderate"?"#f59e0b":s==="mild"?"#60a5fa":"#334155";
const sevKo      = s => s==="severe"?"심각":s==="moderate"?"중등도":s==="mild"?"경미":"없음";
const priColor   = p => p==="High"?"#ef4444":p==="Medium"?"#f59e0b":"#10b981";
const priKo      = p => p==="High"?"높음":p==="Medium"?"중간":"낮음";

function ScoreGauge({ score, label, labelKo, color }) {
  const c = 2*Math.PI*36, off = c-(score/100)*c;
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5}}>
      <svg width="80" height="80" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r="36" fill="none" stroke="#1e293b" strokeWidth="7"/>
        <circle cx="44" cy="44" r="36" fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          transform="rotate(-90 44 44)" style={{transition:"stroke-dashoffset 1.2s"}}/>
        <text x="44" y="48" textAnchor="middle" fill="white" fontSize="16" fontWeight="700" fontFamily="monospace">{score}</text>
      </svg>
      <div style={{textAlign:"center"}}>
        <div style={{color:"#475569",fontSize:9,letterSpacing:"0.08em",textTransform:"uppercase"}}>{label}</div>
        <div style={{color:"#94a3b8",fontSize:10}}>{labelKo}</div>
      </div>
    </div>
  );
}

function MeasurementBar({ item }) {
  const pct = Math.min(100,(item.current/(item.ideal*1.5))*100);
  const idPct = (item.ideal/(item.ideal*1.5))*100;
  const gc = gradeColor(item.grade);
  return (
    <div style={{marginBottom:13}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
        <div>
          <span style={{color:"#e2e8f0",fontSize:12,fontWeight:600}}>{item.nameKo}</span>
          <span style={{color:"#475569",fontSize:10,marginLeft:5}}>{item.name}</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <span style={{color:"#94a3b8",fontSize:11}}>
            현재 <b style={{color:"#e2e8f0",fontFamily:"monospace"}}>{item.current}{item.unit}</b>
            {" / "}이상 <b style={{color:"#60a5fa",fontFamily:"monospace"}}>{item.ideal}{item.unit}</b>
          </span>
          <span style={{background:gc+"22",color:gc,border:`1px solid ${gc}44`,borderRadius:4,padding:"1px 6px",fontSize:11,fontWeight:700,fontFamily:"monospace"}}>{item.grade}</span>
        </div>
      </div>
      <div style={{position:"relative",height:7,background:"#1e293b",borderRadius:4,overflow:"visible"}}>
        <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${gc}88,${gc})`,borderRadius:4}}/>
        <div style={{position:"absolute",left:`${idPct}%`,top:-3,width:2,height:13,background:"#60a5fa",borderRadius:1,transform:"translateX(-50%)"}}/>
      </div>
      {item.fillerAreaKo && <div style={{marginTop:3,fontSize:10,color:"#f59e0b"}}>▶ MD Code: <b style={{color:"#fbbf24"}}>{item.fillerAreaKo}</b></div>}
    </div>
  );
}

// ─── Face Map SVG ──────────────────────────────────────────────────────────
const FACE_ZONES = [
  {id:"T1", x:62,  y:68,  r:9},  {id:"T2", x:138, y:68,  r:9},
  {id:"E1", x:76,  y:99,  r:7},  {id:"E2", x:100, y:97,  r:6},  {id:"E3", x:124, y:99,  r:7},
  {id:"G1", x:100, y:94,  r:6},
  {id:"Tt3",x:80,  y:116, r:6},  {id:"Tt1",x:100, y:119, r:7},  {id:"Tt2",x:120, y:116, r:6},
  {id:"Ck1",x:50,  y:107, r:9},  {id:"Ck2",x:66,  y:122, r:8},  {id:"Ck3",x:84,  y:132, r:8},  {id:"Ck4",x:148,y:107, r:9},
  {id:"N1", x:100, y:110, r:6},
  {id:"NL1",x:71,  y:140, r:7},  {id:"NL2",x:67,  y:152, r:7},  {id:"NL3",x:65,  y:163, r:6},
  {id:"Lp1",x:100, y:157, r:7},  {id:"Lp6",x:74,  y:158, r:7},
  {id:"M1", x:66,  y:168, r:6},  {id:"M2", x:64,  y:178, r:6},
  {id:"C1", x:100, y:177, r:7},  {id:"C2", x:100, y:188, r:7},
  {id:"Jw1",x:48,  y:158, r:8},  {id:"Jw4",x:77,  y:191, r:7},  {id:"Jw5",x:57,  y:182, r:7},
];
const BILATERAL = new Set(["T1","T2","E1","E3","Tt2","Tt3","Ck1","Ck2","Ck3","Ck4","NL1","NL2","Lp6","M1","M2","Jw1","Jw4","Jw5"]);

function MDFaceMap({ assessments }) {
  const aMap = {};
  (assessments||[]).forEach(a => { aMap[a.code] = a; });

  const renderZone = (z, flip) => {
    const cx = flip ? 200-z.x : z.x;
    const a = aMap[z.id];
    if (!a) return (
      <g key={z.id+(flip?"_r":"")}>
        <circle cx={cx} cy={z.y} r={z.r} fill="#0f1f38" stroke="#1e3a5f" strokeWidth="1" opacity="0.5"/>
        <text x={cx} y={z.y+3.5} textAnchor="middle" fill="#334155" fontSize="5.5" fontFamily="monospace">{z.id}</text>
      </g>
    );
    const sc = sevColor(a.severity);
    const pc = PILLAR_COLOR[a.pillar]||"#475569";
    return (
      <g key={z.id+(flip?"_r":"")}>
        <circle cx={cx} cy={z.y} r={z.r+3} fill={pc+"18"} stroke={pc} strokeWidth="1.5" opacity="0.7"/>
        <circle cx={cx} cy={z.y} r={z.r} fill={sc+"55"} stroke={sc} strokeWidth="1.5"/>
        <text x={cx} y={z.y+3.5} textAnchor="middle" fill="white" fontSize="5.5" fontWeight="700" fontFamily="monospace">{z.id}</text>
        <circle cx={cx+z.r-1} cy={z.y-z.r+1} r="4" fill="#0a1628" stroke={sc} strokeWidth="1"/>
        <text x={cx+z.r-1} y={z.y-z.r+3} textAnchor="middle" fill={sc} fontSize="4.5" fontWeight="700">{a.priority}</text>
      </g>
    );
  };

  return (
    <div style={{display:"flex",justifyContent:"center"}}>
      <svg width="200" height="230" viewBox="0 0 200 230" style={{overflow:"visible"}}>
        <ellipse cx="100" cy="130" rx="72" ry="95" fill="#0a1628" stroke="#1e3a5f" strokeWidth="1.5"/>
        <ellipse cx="100" cy="50"  rx="65" ry="25" fill="#0d1f38" stroke="#1e3a5f" strokeWidth="1"/>
        <ellipse cx="78"  cy="107" rx="11" ry="6"  fill="#1e293b" stroke="#334155" strokeWidth="1"/>
        <ellipse cx="122" cy="107" rx="11" ry="6"  fill="#1e293b" stroke="#334155" strokeWidth="1"/>
        <line x1="100" y1="113" x2="100" y2="130" stroke="#1e3a5f" strokeWidth="1.5"/>
        <path d="M84 158 Q100 168 116 158" fill="none" stroke="#1e3a5f" strokeWidth="1.5"/>
        {FACE_ZONES.map(z => renderZone(z, false))}
        {FACE_ZONES.filter(z => BILATERAL.has(z.id) && Math.abs(200-z.x-z.x)>5).map(z => renderZone(z, true))}
      </svg>
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────────────────
export default function FaceAnalysisApp() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [step, setStep] = useState("upload");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const fileRef = useRef();

  const handleFile = useCallback(file => {
    if (!file) return;
    const r = new FileReader();
    r.onload = e => { setImage(e.target.result); setImageBase64(e.target.result.split(",")[1]); };
    r.readAsDataURL(file);
  }, []);

  const analyze = async () => {
    if (!imageBase64) return;
    setError(null); setStep("analyzing");
    try {
      const res = await fetch(API_URL, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:4000,
          messages:[{role:"user",content:[
            {type:"image",source:{type:"base64",media_type:"image/jpeg",data:imageBase64}},
            {type:"text",text:ANALYSIS_PROMPT}
          ]}]
        })
      });
      const data = await res.json();
      const text = data.content?.find(c=>c.type==="text")?.text||"";
      setResult(JSON.parse(text.replace(/```json|```/g,"").trim()));
      setStep("report"); setActiveTab("overview");
    } catch(e) {
      setError("분석 중 오류가 발생했습니다. 다시 시도해주세요."); setStep("upload");
    }
  };

  const reset = () => { setImage(null); setImageBase64(null); setResult(null); setError(null); setStep("upload"); };

  const S = {
    card: { background:"#0a1628", border:"1px solid #1e3a5f", borderRadius:14, padding:"18px", marginBottom:12 },
    label: (color="#60a5fa") => ({ fontSize:10, color, letterSpacing:"0.1em", fontWeight:700 }),
  };

  const SectionHead = ({n,title,sub,color="#60a5fa"}) => (
    <div style={{marginBottom:14}}>
      <span style={S.label(color)}>{n} · {title}</span>
      {sub && <div style={{color:"#475569",fontSize:11,marginTop:3}}>{sub}</div>}
    </div>
  );

  const tabs = [{id:"overview",label:"인상 개요"},{id:"mdcodes",label:"MD Codes™"},{id:"ratios",label:"황금비율"},{id:"treatment",label:"치료 계획"}];

  return (
    <div style={{minHeight:"100vh",background:"#060d1a",fontFamily:"'Pretendard','Noto Sans KR',sans-serif",color:"#e2e8f0",paddingBottom:60}}>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .fi{animation:fadeIn .35s ease}
      `}</style>

      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#0a1628,#0f1f3a)",borderBottom:"1px solid #1e3a5f",padding:"14px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,background:"linear-gradient(135deg,#0ea5e9,#6366f1)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>◈</div>
          <div>
            <div style={{fontSize:12,fontWeight:800,letterSpacing:"0.04em"}}>FACE ANALYSIS SYSTEM</div>
            <div style={{fontSize:9,color:"#60a5fa",letterSpacing:"0.12em"}}>MD CODES™ · AESTHETIC MEDICINE · AI</div>
          </div>
        </div>
        <div style={{fontSize:9,color:"#1e3a5f",letterSpacing:"0.1em"}}>v3.0</div>
      </div>

      <div style={{maxWidth:680,margin:"0 auto",padding:"0 13px"}}>

        {/* ── UPLOAD ── */}
        {step==="upload" && (
          <div className="fi">
            <div style={{textAlign:"center",padding:"26px 0 16px"}}>
              <div style={{display:"inline-block",background:"#0ea5e922",border:"1px solid #1e3a5f",borderRadius:12,padding:"4px 13px",marginBottom:12,fontSize:10,color:"#60a5fa",letterSpacing:"0.1em"}}>
                MD CODES™ (de Maio 2020) · 6 PEER-REVIEWED STUDIES
              </div>
              <h1 style={{fontSize:22,fontWeight:900,background:"linear-gradient(135deg,#f1f5f9,#60a5fa)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",margin:"0 0 8px",lineHeight:1.2}}>
                안면 황금비율 + MD Codes™<br/>정밀 분석 리포트
              </h1>
              <p style={{color:"#475569",fontSize:11,lineHeight:1.7,maxWidth:360,margin:"0 auto"}}>
                파운데이션 → 윤곽 → 정밀 교정 · 3단계 치료 계획<br/>
                8가지 감성 속성 방정식 · 75개 주입 포인트 분석
              </p>
            </div>

            <div style={{display:"flex",flexWrap:"wrap",gap:4,justifyContent:"center",marginBottom:18}}>
              {["MD Codes™ de Maio 2020","Willis & Todorov 2006","Oosterhof & Todorov 2008","Sutherland 2013","Vernon 2014","Pallett 2010"].map(s=>(
                <span key={s} style={{background:"#0f1f3a",border:"1px solid #1e3a5f",borderRadius:20,padding:"2px 9px",fontSize:10,color:"#60a5fa"}}>{s}</span>
              ))}
            </div>

            {/* Three pillars preview */}
            <div style={{...S.card,marginBottom:14}}>
              <div style={S.label("#a78bfa")}>MD CODES™ 3단계 치료 방법론</div>
              <div style={{color:"#475569",fontSize:11,marginBottom:12,marginTop:3}}>파운데이션부터 시작해야 모든 상위 단계 효과가 극대화됩니다</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                {[
                  {phase:"foundation",n:"01",desc:"미드페이스 구조 확립",codes:"Ck1·Ck2·Ck3·Ck4"},
                  {phase:"contour",   n:"02",desc:"상하안면 윤곽 완성",  codes:"T1·C계열·Jw계열"},
                  {phase:"refinement",n:"03",desc:"눈/입 주변 마무리",   codes:"Tt·Lp·NL·E계열"},
                ].map(p=>(
                  <div key={p.phase} style={{background:PILLAR_COLOR[p.phase]+"11",border:`1px solid ${PILLAR_COLOR[p.phase]}33`,borderRadius:10,padding:"10px 8px",textAlign:"center"}}>
                    <div style={{width:26,height:26,borderRadius:"50%",background:PILLAR_COLOR[p.phase],display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 6px",fontSize:12,fontWeight:800,color:"white"}}>{p.n}</div>
                    <div style={{color:"white",fontSize:11,fontWeight:700,marginBottom:3}}>{PILLAR_KO[p.phase]}</div>
                    <div style={{color:PILLAR_COLOR[p.phase],fontSize:9,fontFamily:"monospace",marginBottom:3}}>{p.codes}</div>
                    <div style={{color:"#475569",fontSize:9}}>{p.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div
              onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f?.type.startsWith("image/"))handleFile(f);}}
              onDragOver={e=>e.preventDefault()}
              onClick={()=>!image&&fileRef.current.click()}
              style={{border:image?"2px solid #0ea5e9":"2px dashed #1e3a5f",borderRadius:14,padding:image?"12px":"34px 18px",textAlign:"center",cursor:image?"default":"pointer",background:"linear-gradient(135deg,#0a1628,#0d1f38)"}}
            >
              {image ? (
                <div>
                  <img src={image} alt="" style={{width:"100%",maxHeight:300,objectFit:"contain",borderRadius:10}}/>
                  <div style={{marginTop:10,display:"flex",gap:8,justifyContent:"center"}}>
                    <button onClick={reset} style={{background:"#1e293b",border:"1px solid #334155",color:"#94a3b8",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:12}}>다시 선택</button>
                    <button onClick={analyze} style={{background:"linear-gradient(135deg,#0ea5e9,#6366f1)",border:"none",color:"white",borderRadius:8,padding:"8px 22px",cursor:"pointer",fontSize:13,fontWeight:700}}>🔬 MD Codes 분석</button>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{fontSize:38,marginBottom:10}}>📷</div>
                  <div style={{color:"#e2e8f0",fontSize:14,fontWeight:600,marginBottom:4}}>사진을 업로드하세요</div>
                  <div style={{color:"#475569",fontSize:11,lineHeight:1.7}}>정면 사진 권장 · JPG/PNG · 드래그 또는 탭</div>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="user" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])}/>
            {error&&<div style={{marginTop:10,background:"#450a0a",border:"1px solid #991b1b",borderRadius:10,padding:"10px 14px",color:"#fca5a5",fontSize:12}}>{error}</div>}
          </div>
        )}

        {/* ── ANALYZING ── */}
        {step==="analyzing"&&(
          <div style={{textAlign:"center",padding:"60px 0"}}>
            {image&&<img src={image} alt="" style={{width:90,height:90,objectFit:"cover",borderRadius:"50%",border:"3px solid #0ea5e9",display:"block",margin:"0 auto 18px"}}/>}
            <div style={{width:48,height:48,margin:"0 auto 18px",border:"4px solid #1e3a5f",borderTop:"4px solid #0ea5e9",borderRadius:"50%",animation:"spin 1s linear infinite"}}/>
            <div style={{color:"#e2e8f0",fontSize:16,fontWeight:700,marginBottom:7}}>MD Codes™ 분석 중...</div>
            <div style={{color:"#475569",fontSize:12,lineHeight:2}}>
              75개 MD Codes 주입 포인트 분석<br/>
              파운데이션 · 윤곽 · 정밀 교정 계획 수립<br/>
              8가지 감성 속성 방정식 매칭 중
            </div>
          </div>
        )}

        {/* ── REPORT ── */}
        {step==="report"&&result&&(
          <div className="fi">
            {/* Patient bar */}
            <div style={{background:"linear-gradient(135deg,#0a1628,#0f1f3a)",border:"1px solid #1e3a5f",borderRadius:"0 0 14px 14px",padding:"14px",marginBottom:10,display:"flex",alignItems:"center",gap:10}}>
              {image&&<img src={image} alt="" style={{width:56,height:56,objectFit:"cover",borderRadius:"50%",border:"2px solid #0ea5e9",flexShrink:0}}/>}
              <div style={{flex:1}}>
                <div style={{fontSize:9,color:"#60a5fa",letterSpacing:"0.1em",marginBottom:5}}>FACIAL ANALYSIS REPORT · MD CODES™ · AI</div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {[["얼굴형",result.patientSummary.faceShape],["추정연령",result.patientSummary.ageEstimate],["성별",result.patientSummary.gender]].map(([k,v])=>(
                    <div key={k} style={{background:"#0d1f38",border:"1px solid #1e3a5f",borderRadius:5,padding:"2px 7px",fontSize:10}}>
                      <span style={{color:"#475569"}}>{k} </span><span style={{color:"#e2e8f0",fontWeight:600}}>{v}</span>
                    </div>
                  ))}
                </div>
                {result.patientSummary.primaryConcern&&<div style={{marginTop:5,fontSize:10,color:"#f59e0b"}}>주 고민: {result.patientSummary.primaryConcern}</div>}
              </div>
              <div style={{textAlign:"center",flexShrink:0}}>
                <div style={{width:54,height:54,borderRadius:"50%",background:`conic-gradient(#0ea5e9 ${result.patientSummary.overallScore*3.6}deg,#1e293b 0)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <div style={{width:40,height:40,borderRadius:"50%",background:"#0a1628",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}>
                    <span style={{fontSize:15,fontWeight:800,color:"#0ea5e9",fontFamily:"monospace",lineHeight:1}}>{result.patientSummary.overallScore}</span>
                    <span style={{fontSize:8,color:"#475569"}}>/100</span>
                  </div>
                </div>
                <div style={{fontSize:8,color:"#475569",marginTop:3}}>종합점수</div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{display:"flex",gap:3,marginBottom:10,background:"#0a1628",border:"1px solid #1e3a5f",borderRadius:10,padding:3}}>
              {tabs.map(t=>(
                <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{flex:1,padding:"7px 3px",borderRadius:7,border:"none",cursor:"pointer",fontSize:11,fontWeight:600,transition:"all .2s",background:activeTab===t.id?"linear-gradient(135deg,#0ea5e9,#6366f1)":"transparent",color:activeTab===t.id?"white":"#475569"}}>{t.label}</button>
              ))}
            </div>

            {/* ── TAB: OVERVIEW ── */}
            {activeTab==="overview"&&(
              <div className="fi">
                <div style={S.card}>
                  <SectionHead n="01" title="인상 5축 평가" sub="Willis & Todorov (2006) · Sutherland et al. (2013)"/>
                  <div style={{display:"flex",justifyContent:"space-around",flexWrap:"wrap",gap:8}}>
                    <ScoreGauge score={result.impressionScores.trustworthiness}       label="Trustworthiness" labelKo="신뢰성"   color="#0ea5e9"/>
                    <ScoreGauge score={result.impressionScores.dominance}              label="Dominance"       labelKo="지배성"   color="#8b5cf6"/>
                    <ScoreGauge score={result.impressionScores.youthfulAttractiveness} label="Youthful-Attr."  labelKo="젊음-매력" color="#10b981"/>
                    <ScoreGauge score={result.impressionScores.competence}             label="Competence"      labelKo="유능함"   color="#f59e0b"/>
                    <ScoreGauge score={result.impressionScores.approachability}        label="Approachability" labelKo="접근성"   color="#ec4899"/>
                  </div>
                </div>

                <div style={S.card}>
                  <SectionHead n="02" title="동안지수 (Babyface Index)" sub="Zebrowitz (1997)"/>
                  <div style={{height:9,background:"#1e293b",borderRadius:5,overflow:"hidden",marginBottom:5}}>
                    <div style={{height:"100%",width:`${result.babyfaceIndex.score}%`,background:"linear-gradient(90deg,#6366f1,#ec4899)",borderRadius:5}}/>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                    <span style={{color:"#64748b",fontSize:10}}>성숙한 인상</span>
                    <span style={{fontFamily:"monospace",color:"#f1f5f9",fontWeight:700,fontSize:16}}>{result.babyfaceIndex.score}<span style={{color:"#475569",fontSize:11}}>/100 · {result.babyfaceIndex.level}</span></span>
                    <span style={{color:"#64748b",fontSize:10}}>동안 인상</span>
                  </div>
                  <div style={{background:"#0d1f38",border:"1px solid #1e293b",borderRadius:8,padding:"8px 10px",fontSize:11,color:"#94a3b8",lineHeight:1.6}}>{result.babyfaceIndex.description}</div>
                </div>

                <div style={S.card}>
                  <SectionHead n="03" title="감성 속성 분석" sub="MD Codes™ Emotional Attributes (de Maio 2020)" color="#a78bfa"/>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
                    {(result.mdCodesAnalysis?.unfavorableAttributes||[]).map(attr=>(
                      <div key={attr} style={{background:"#1e0a0a",border:"1px solid #ef444433",borderRadius:8,padding:"5px 11px",display:"flex",alignItems:"center",gap:5}}>
                        <span style={{fontSize:15}}>{EMOTION_ICON[attr]||"⚠"}</span>
                        <span style={{color:"#fca5a5",fontSize:12,fontWeight:600}}>{EMOTION_KO[attr]||attr}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{fontSize:10,color:"#475569",marginBottom:8}}>추천 감성 개선 방정식</div>
                  {(result.mdCodesAnalysis?.recommendedEquations||[]).map((eq,i)=>(
                    <div key={i} style={{background:"#0d1f38",border:"1px solid #1e3a5f",borderRadius:10,padding:"10px 12px",marginBottom:8}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                        <span style={{color:"#e2e8f0",fontSize:13,fontWeight:700}}>{eq.labelKo}</span>
                        <span style={{background:"#10b98122",color:"#10b981",border:"1px solid #10b98133",borderRadius:4,padding:"1px 7px",fontSize:11,fontFamily:"monospace"}}>매치 {eq.matchScore}%</span>
                      </div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:6}}>
                        {eq.primaryCodes.map(c=>(
                          <span key={c} style={{background:"#1e293b",color:"#60a5fa",border:"1px solid #1e3a5f",borderRadius:4,padding:"1px 6px",fontSize:10,fontFamily:"monospace",fontWeight:700}}>{c}</span>
                        ))}
                      </div>
                      <div style={{fontSize:11,color:"#64748b"}}>{eq.rationale}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── TAB: MD CODES ── */}
            {activeTab==="mdcodes"&&(
              <div className="fi">
                <div style={S.card}>
                  <SectionHead n="MD" title="Codes™ 안면 맵" sub="de Maio (2020) · 13 Areas · 75 Injection Points · 주입 우선순위 시각화" color="#a78bfa"/>
                  {/* Legend */}
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12,justifyContent:"center"}}>
                    {Object.entries(PILLAR_COLOR).map(([k,c])=>(
                      <div key={k} style={{display:"flex",alignItems:"center",gap:4,fontSize:10}}>
                        <div style={{width:9,height:9,borderRadius:"50%",background:c}}/>
                        <span style={{color:"#94a3b8"}}>{PILLAR_KO[k]}</span>
                      </div>
                    ))}
                    {[["심각","#ef4444"],["중등도","#f59e0b"],["경미","#60a5fa"]].map(([l,c])=>(
                      <div key={l} style={{display:"flex",alignItems:"center",gap:4,fontSize:10}}>
                        <div style={{width:9,height:9,borderRadius:"50%",background:c}}/>
                        <span style={{color:"#94a3b8"}}>{l}</span>
                      </div>
                    ))}
                  </div>
                  <MDFaceMap assessments={result.mdCodesAnalysis?.codeAssessments}/>
                </div>

                <div style={S.card}>
                  <SectionHead n="04" title="부위별 MD Codes 상세 분석" sub="우선순위 순 · 각 코드 임상 정보"/>
                  {(result.mdCodesAnalysis?.codeAssessments||[])
                    .sort((a,b)=>a.priority-b.priority)
                    .map((assessment,i)=>{
                      const ci = MD_CODES_DB[assessment.code];
                      const sc = sevColor(assessment.severity);
                      const pc = PILLAR_COLOR[assessment.pillar];
                      return (
                        <div key={i} style={{background:"#0d0d1f",border:`1px solid ${pc}33`,borderRadius:12,padding:"12px",marginBottom:8,position:"relative",overflow:"hidden"}}>
                          <div style={{position:"absolute",top:0,left:0,width:3,height:"100%",background:pc}}/>
                          <div style={{paddingLeft:8}}>
                            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:6}}>
                              <div style={{display:"flex",alignItems:"center",gap:7}}>
                                <span style={{background:pc+"22",color:pc,border:`1px solid ${pc}44`,borderRadius:5,padding:"2px 8px",fontSize:12,fontWeight:800,fontFamily:"monospace"}}>{assessment.code}</span>
                                <div>
                                  <div style={{color:"#e2e8f0",fontSize:12,fontWeight:600}}>{ci?.nameKo||assessment.code}</div>
                                  <div style={{color:"#475569",fontSize:10}}>{ci?.area}</div>
                                </div>
                              </div>
                              <div style={{display:"flex",gap:4,alignItems:"center"}}>
                                <span style={{background:sc+"22",color:sc,border:`1px solid ${sc}44`,borderRadius:4,padding:"1px 6px",fontSize:10}}>{sevKo(assessment.severity)}</span>
                                <span style={{background:"#1e293b",color:"#60a5fa",borderRadius:4,padding:"1px 6px",fontSize:10,fontFamily:"monospace"}}>#{assessment.priority}</span>
                              </div>
                            </div>
                            <div style={{display:"flex",gap:5,marginBottom:6,flexWrap:"wrap"}}>
                              <div style={{background:PILLAR_COLOR[assessment.pillar]+"11",border:`1px solid ${PILLAR_COLOR[assessment.pillar]}33`,borderRadius:5,padding:"2px 7px",fontSize:10,color:pc}}>
                                Step {assessment.pillar==="foundation"?"1":assessment.pillar==="contour"?"2":"3"} · {PILLAR_KO[assessment.pillar]}
                              </div>
                              <div style={{background:"#1e0a0a",border:"1px solid #ef444422",borderRadius:5,padding:"2px 7px",fontSize:10,color:"#fca5a5"}}>
                                {EMOTION_ICON[assessment.emotionalImpact]||"⚠"} {EMOTION_KO[assessment.emotionalImpact]||assessment.emotionalImpact}
                              </div>
                            </div>
                            {ci&&<div style={{fontSize:11,color:"#64748b",lineHeight:1.5,marginBottom:5}}>{ci.desc}</div>}
                            {ci&&(
                              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                                <span style={{fontSize:10,color:"#0ea5e9"}}>💉 {ci.product}</span>
                                <span style={{fontSize:10,color:"#f59e0b",fontFamily:"monospace"}}>{ci.volume}</span>
                                {ci.alertLevel==="alert"&&<span style={{fontSize:10,color:"#ef4444"}}>⚠ Alert Area</span>}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* ── TAB: RATIOS ── */}
            {activeTab==="ratios"&&(
              <div className="fi">
                <div style={S.card}>
                  <SectionHead n="05" title="황금비율 3축 분석" sub="Pallett et al. (2010)"/>
                  <div style={{display:"flex",gap:8}}>
                    {[
                      {label:"수직 비율",sub:"눈~입 / 얼굴길이",...result.goldenRatios.verticalRatio,  unit:"%"},
                      {label:"수평 비율",sub:"양눈 거리 / 너비",...result.goldenRatios.horizontalRatio,unit:"%"},
                      {label:"대칭도",   sub:"좌우 안면 대칭",  ...result.goldenRatios.facialSymmetry, unit:"%"},
                    ].map(item=>{
                      const gc=gradeColor(item.grade);
                      return (
                        <div key={item.label} style={{flex:1,background:"#0d1f38",border:`1px solid ${gc}33`,borderRadius:12,padding:"12px 8px",textAlign:"center"}}>
                          <div style={{color:"#475569",fontSize:9,letterSpacing:"0.08em",marginBottom:5}}>{item.label.toUpperCase()}</div>
                          <div style={{fontFamily:"monospace",fontSize:22,fontWeight:700,color:gc,lineHeight:1}}>{item.current}{item.unit}</div>
                          <div style={{color:"#475569",fontSize:10,margin:"3px 0"}}>이상 {item.ideal}{item.unit}</div>
                          <div style={{background:gc+"22",color:gc,borderRadius:4,padding:"1px 0",fontSize:13,fontWeight:700,marginTop:4}}>{item.grade}</div>
                          <div style={{fontSize:10,color:item.deviation>0?"#10b981":"#f59e0b",marginTop:3,fontFamily:"monospace"}}>{item.deviation>0?"+":""}{item.deviation}{item.unit}</div>
                          <div style={{color:"#1e3a5f",fontSize:8,marginTop:4}}>{item.sub}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div style={S.card}>
                  <SectionHead n="06" title="안면 세부 지표" sub="Vernon et al. (2014) · 65-Point Analysis"/>
                  {result.vernonMeasurements.map((item,i)=><MeasurementBar key={i} item={item}/>)}
                </div>
              </div>
            )}

            {/* ── TAB: TREATMENT ── */}
            {activeTab==="treatment"&&(
              <div className="fi">
                {/* 3-pillar plan */}
                {result.mdCodesAnalysis?.treatmentPlan&&(
                  <div style={S.card}>
                    <SectionHead n="07" title="MD Codes™ 3단계 치료 계획" sub={`총 예상 용량 ${result.mdCodesAnalysis.treatmentPlan.totalEstimatedVolume} · ${result.mdCodesAnalysis.treatmentPlan.sessions}회 시술 권장`} color="#a78bfa"/>
                    {result.mdCodesAnalysis.treatmentPlan.pillars.map((p,i)=>(
                      <div key={i} style={{background:PILLAR_COLOR[p.phase]+"0d",border:`1px solid ${PILLAR_COLOR[p.phase]}33`,borderRadius:12,padding:"14px",marginBottom:10}}>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                          <div style={{width:28,height:28,borderRadius:"50%",background:PILLAR_COLOR[p.phase],display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13}}>{p.step}</div>
                          <div>
                            <span style={{color:"white",fontSize:13,fontWeight:700}}>{p.phaseKo}</span>
                            <span style={{color:"#475569",fontSize:10,marginLeft:5}}>{p.phase}</span>
                          </div>
                          <span style={{marginLeft:"auto",background:"#0d1f38",color:"#f59e0b",border:"1px solid #f59e0b33",borderRadius:5,padding:"2px 8px",fontSize:11,fontFamily:"monospace"}}>{p.volume}</span>
                        </div>
                        <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:8}}>
                          {p.codes.map(c=>{
                            const ci=MD_CODES_DB[c];
                            return (
                              <div key={c} style={{background:"#0a0a1a",border:`1px solid ${PILLAR_COLOR[p.phase]}44`,borderRadius:6,padding:"3px 8px"}}>
                                <span style={{color:PILLAR_COLOR[p.phase],fontSize:11,fontWeight:700,fontFamily:"monospace"}}>{c}</span>
                                {ci&&<span style={{color:"#475569",fontSize:9,marginLeft:3}}>{ci.nameKo.split("(")[0].trim()}</span>}
                              </div>
                            );
                          })}
                        </div>
                        <div style={{fontSize:11,color:"#64748b",lineHeight:1.6}}>{p.rationale}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Top 3 filler recommendations */}
                <div style={{background:"linear-gradient(135deg,#0a1628,#150a24)",border:"1px solid #3b1e5f",borderRadius:14,padding:"18px",marginBottom:12}}>
                  <SectionHead n="08" title="필러 시술 우선순위 (TOP 3)" sub="MD Codes™ + 인상 연구 통합 분석" color="#a78bfa"/>
                  {result.fillerRecommendations.map((rec,i)=>(
                    <div key={i} style={{background:"#0d0d1f",border:"1px solid #1e1e3a",borderRadius:12,padding:"14px",marginBottom:10,position:"relative",overflow:"hidden"}}>
                      <div style={{position:"absolute",top:0,left:0,width:3,height:"100%",background:priColor(rec.priority)}}/>
                      <div style={{paddingLeft:8}}>
                        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:7}}>
                          <div style={{display:"flex",alignItems:"center",gap:7}}>
                            <span style={{background:"#1e1e3a",color:"#a78bfa",fontFamily:"monospace",fontSize:11,fontWeight:700,padding:"2px 6px",borderRadius:4}}>#{rec.rank}</span>
                            <div>
                              <div style={{color:"#e2e8f0",fontSize:13,fontWeight:700}}>{rec.areaKo}</div>
                              <div style={{color:"#475569",fontSize:10}}>{rec.area}</div>
                            </div>
                          </div>
                          <div>
                            <div style={{background:priColor(rec.priority)+"22",color:priColor(rec.priority),border:`1px solid ${priColor(rec.priority)}44`,borderRadius:4,padding:"1px 7px",fontSize:10,marginBottom:3}}>우선순위: {priKo(rec.priority)}</div>
                            {rec.pillar&&<div style={{background:PILLAR_COLOR[rec.pillar]+"22",color:PILLAR_COLOR[rec.pillar],border:`1px solid ${PILLAR_COLOR[rec.pillar]}33`,borderRadius:4,padding:"1px 7px",fontSize:9}}>{PILLAR_KO[rec.pillar]}</div>}
                          </div>
                        </div>
                        {rec.mdCodes?.length>0&&(
                          <div style={{display:"flex",gap:4,marginBottom:7,flexWrap:"wrap"}}>
                            {rec.mdCodes.map(c=><span key={c} style={{background:"#0d1f38",color:"#60a5fa",border:"1px solid #1e3a5f",borderRadius:4,padding:"1px 7px",fontSize:11,fontFamily:"monospace",fontWeight:700}}>{c}</span>)}
                          </div>
                        )}
                        <div style={{display:"flex",gap:6,marginBottom:7,flexWrap:"wrap"}}>
                          <div style={{background:"#10b98122",border:"1px solid #10b98133",borderRadius:6,padding:"3px 8px",fontSize:11}}>
                            <span style={{color:"#64748b"}}>기대 효과 </span><span style={{color:"#10b981",fontWeight:600}}>{rec.impactKo}</span>
                          </div>
                          <div style={{background:"#0ea5e922",border:"1px solid #0ea5e933",borderRadius:6,padding:"3px 8px",fontSize:11}}>
                            <span style={{color:"#64748b"}}>제품 </span><span style={{color:"#0ea5e9",fontWeight:600}}>{rec.productKo}</span>
                          </div>
                          <div style={{background:"#f59e0b22",border:"1px solid #f59e0b33",borderRadius:6,padding:"3px 8px",fontSize:11}}>
                            <span style={{color:"#64748b"}}>용량 </span><span style={{color:"#f59e0b",fontWeight:600,fontFamily:"monospace"}}>{rec.volume}</span>
                          </div>
                        </div>
                        <div style={{background:"#0a0a1a",borderRadius:8,padding:"8px 10px",fontSize:11,color:"#94a3b8",lineHeight:1.7,borderLeft:"2px solid #334155"}}>{rec.rationaleKo}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Research basis */}
                <div style={S.card}>
                  <SectionHead n="09" title="근거 문헌"/>
                  {result.researchInsights.map((r,i)=>(
                    <div key={i} style={{display:"flex",gap:9,marginBottom:10,paddingBottom:10,borderBottom:i<result.researchInsights.length-1?"1px solid #1e293b":"none"}}>
                      <div style={{background:"#0d1f38",border:"1px solid #1e3a5f",borderRadius:5,padding:"3px 7px",fontSize:9,color:"#60a5fa",whiteSpace:"nowrap",height:"fit-content",marginTop:2}}>{r.study}</div>
                      <div>
                        <div style={{color:"#cbd5e1",fontSize:11,marginBottom:3}}>{r.findingKo}</div>
                        <div style={{color:"#475569",fontSize:10,lineHeight:1.5}}>{r.relevance}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{background:"#0a0f1a",border:"1px solid #1e293b",borderRadius:10,padding:"11px 13px",marginBottom:12,fontSize:10,color:"#475569",lineHeight:1.7}}>
                  <b style={{color:"#334155"}}>⚠ 의료 면책 조항 </b>
                  본 분석은 MD Codes™ 방법론 및 AI 기반 보조 도구이며, 의료적 진단이나 치료 권고가 아닙니다. 모든 시술 결정은 전문 의료인의 직접 진찰에 따라야 합니다.
                </div>

                <div style={{display:"flex",gap:8}}>
                  <button onClick={reset} style={{flex:1,background:"#0d1f38",border:"1px solid #1e3a5f",color:"#60a5fa",borderRadius:10,padding:"12px",cursor:"pointer",fontSize:12,fontWeight:600}}>← 새 분석</button>
                  <button onClick={()=>window.print()} style={{flex:2,background:"linear-gradient(135deg,#0ea5e9,#6366f1)",border:"none",color:"white",borderRadius:10,padding:"12px",cursor:"pointer",fontSize:13,fontWeight:700}}>🖨 리포트 저장</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

# IFPMIC 입문 교재 및 실습 계획

## 독자와 구성

이 교재는 IFPMIC를 처음 접하는 신입사원을 위한 온보딩 자료다. 첫 교재의 도착점은 공개 데이터시트의 기능 블록도를 읽는 것이다. 독자는 블록 이름과 입출력을 식별하고 화살표를 따라가며 어디에서 전력이 공급되고, 무엇을 감지·제어하며, 어떤 결과를 내보내는지 이해한다.

전자공학 또는 컴퓨터공학 전공 수업에서 전압·전류·저항과 회로 기호를 접한 독자를 상정한다. 세부 공식을 바로 떠올리거나 전원 회로를 설계해 본 경험까지 전제하지 않는다. 회로 원리가 IP 동작을 이해하는 데 필요할 때는 해당 그림 옆에서 한두 문장으로 짚는다.

첫 그림에는 어댑터·커넥터·배터리·시스템과 네 IP의 위치를 표시한다. 이어 각 장을 IP 고유 개념부터 시작한다. Charger에서는 입력전류 상한과 배터리 충전전류 목표, FG에서는 측정 전류와 추정 잔량, MUIC에서는 액세서리 감지와 신호 경로 선택, PDIC에서는 Type-C 연결 감지와 전력 계약을 다룬다. Linux·Android에서 해당 상태를 관측하는 과정은 심화 절에 둔다. 첫 그림은 기능별 위치도다. MUIC와 PDIC는 각각 독립된 장과 그림으로 설명한다. 연결 감지처럼 겹치는 개념은 각 장에서 해당 IP가 맡는 역할만 한 문장으로 언급한다.

각 그림은 라벨과 설명을 함께 제공한다. 단계 전환을 채택한 그림에서는 이전·다음 버튼과 방향키로 동작 단계를 오갈 수 있고, 필요한 장에서는 조건을 바꾸며 강조된 블록과 전력·신호 경로의 변화를 볼 수 있다. 본문만 차례로 읽어도 전체 동작을 따라갈 수 있도록 기본 상태에 설명을 표시한다.

## 신입사원에게 권하는 읽기 순서

기능 지도 → Charger → FG → MUIC → PDIC까지가 공통 입문이다. 이후에는 관심 있는 IP에서 시작한다. 홈과 사이드바는 아래 순서로 심화 장을 묶고, 관련 파형은 같은 IP 아래에 둔다.

| IP | 입문 뒤에 읽을 하드웨어 동작 | 함께 볼 파형 |
|---|---|---|
| Charger | 벅 스위칭과 입력 제한·보호 → 초기 충전·종료·재충전 | CC·CV |
| FG | 전류 측정·결과 갱신과 잔량 추정 → 부하에서의 0%와 회복 | 전류와 누적 전하량 |
| MUIC | ID·충전 포트 판정 → 신호 스위치 선택과 온저항 | 본문의 정적 경로도 |
| PDIC | 방향·전력 역할·VCONN → 계약 변경·Hard Reset·VBUS 방전 | 계약 메시지와 VBUS |

IP 사이의 전력 흐름을 볼 때는 시스템 편을 연결한다. 방전된 단말의 연결 절은 SYS 공급까지, 저전압 배터리의 초기 충전은 Charger의 BAT 경로에서 다룬다.

## 핵심 IP 네 장의 구성

단말 내 IFPMIC 위치와 역할 소개 다음에는 Charger, FG, MUIC, PDIC 순으로 읽는다. 각 장은 해당 IP의 역할을 한 문장으로 소개한 뒤 기초 용어와 핀의 위치, 내부 동작, 상태 변화를 설명한다.

| 핵심 IP와 역할 | 기초 용어와 위치 | 동작을 설명하는 순서 | 장의 중심 그림 |
|---|---|---|---|
| **Charger · 배터리 충전 제어** | IC 입력 핀에서 본 입력전압과 입력전류, 배터리 단자전압과 배터리로 흐르는 충전전류 | 어댑터의 공급 능력 → 입력전류 상한 → 충전전류·충전전압 목표 → 정전류(CC)에서 정전압(CV)으로 이행. 시스템 소비 전력이 충전에 미치는 영향도 설명한다. | 입력·시스템·배터리 경로에 측정점을 표시하고 전압·전류를 조절하는 블록을 연결한다. |
| **FG (Fuel Gauge) · 배터리 잔량 추정** | 배터리 단자전압(V), 센스 저항 양단의 전압차, 충·방전 전류(A), 전하량(Ah), 잔량 비율(SOC, %) | 센스 저항으로 전류 측정 → 시간에 따른 전하량 변화 누적 → 잔여 용량과 완충 용량의 관계 → SOC 보고. 전압·온도·노화가 추정에 쓰이는 방식은 칩별로 설명한다. | 센스 저항의 위치와 전류 부호를 표시하고, 측정값이 잔량 추정 블록을 거쳐 SOC로 보고되는 경로를 그린다. |
| **MUIC (Micro USB Interface IC) · 연결 종류 감지와 신호 경로 선택** | Micro-USB의 전원선(VBUS), 데이터선(D+/D−), 액세서리 식별용 ID 핀, 내부 신호 스위치 | 연결 감지 → ID 핀의 전기적 특성 또는 BC1.2의 D+/D− 검출 결과로 종류 판정 → 해당 신호 경로 선택 → 분리 시 상태 해제. 감지 방식과 경로는 대상 칩 기준으로 표시한다. | 커넥터에서 감지 회로로 들어가는 선과 스위치를 거쳐 USB·UART 등으로 이어지는 선을 한 그림에 놓는다. |
| **PDIC (USB Power Delivery IC) · Type-C 연결 감지와 전력 협상** | 연결 방향을 감지하는 CC1·CC2, 전력을 공급하는 Source와 받는 Sink, 전력선 VBUS, 전력 계약 | Type-C 연결·방향 확인 → Source가 공급 조건 제시 → Sink가 조건 요청 → 수락 → 전원 준비 완료. 협상 결과가 Charger의 입력 조건으로 이어지는 지점을 설명한다. | CC 핀에서 감지·협상 블록으로 이어지는 신호 경로와 VBUS 전력 경로를 표시한다. |

### 원문 그림으로 이어지는 각 장의 구성

첫 그림 상단에 ‘이 장이 설명하는 범위’를 한 줄로 적는다. 전공 기초를 다시 강의할 필요는 없지만, 그림을 해석하는 데 쓰이는 관례는 바로 옆에 짧게 적는다. 본문에는 핵심 원문 표기를 병기하고 장 끝에는 **교재의 한국어 이름 → 해당 부품의 원문 표기 → 원문의 그림 번호 또는 절·쪽** 순으로 대응표를 제공한다.

| 장 | 첫 그림에 적을 관례와 설명의 끝점 | 장 끝에서 함께 읽을 공개 원문 그림 |
|---|---|---|
| Charger | SYS는 시스템에 전원을 공급하는 노드다. 입력 상한·충전 목표·실제 전류는 각각의 위치에 따로 표시한다. CC는 정전류(Constant Current)다. 끝점은 충전기가 배터리 경로를 제어하는 곳이다. | 입력·시스템·배터리 → VBUS·SYS·BAT, 충전 제어 → CHARGE CONTROL. [BQ25890/2 §9.1, 18쪽](https://www.ti.com/lit/ds/symlink/bq25890.pdf#page=18) |
| FG | 전류 화살표에 충전·방전 부호 기준을 붙인다. 센스 저항에서 측정한 전압차, 누적한 전하량, 추정한 잔량을 구분한다. 끝점은 FG가 호스트에 보고하는 SOC다. 화면의 배터리 %는 이후 단계의 표시값이다. | 센스 저항 → RSENSE, 전하 누적 → COULOMB COUNTER INTEGRATOR. 이 그림은 해당 제품의 추정 알고리즘을 설명한다. [MAX17260 그림 2, 19쪽](https://www.analog.com/media/en/technical-documentation/data-sheets/max17260.pdf#page=19) |
| MUIC | 감지할 때 쓰는 선과 판정 후 연결되는 선을 각각 표시한다. 끝점은 부품이 보고하는 연결 종류와 스위치가 선택한 신호 경로다. | 액세서리 식별 → Accessory ID Detection, 신호 경로 선택 → Switches. [TSU6721 Block Diagram, 3쪽](https://www.ti.com/lit/ds/symlink/tsu6721.pdf#page=3) |
| PDIC | CC는 구성 채널(Configuration Channel)이고 VBUS는 전원선이다. 끝점은 포트에서 합의한 공급 조건이다. 실제 배터리 전류는 Charger 장에서 다룬다. | 구성 채널 핀 → CC1·CC2. 커넥터에서 컨트롤러로 이어지는 연결을 읽는다. [MAX77958 Simplified Block Diagram, 2쪽](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77958.pdf#page=2) |

위 네 그림은 해당 제품의 표기를 읽는 기준이다. 같은 자료를 공통 동작의 근거로 사용할 때는 아래의 주장별 근거 검토를 거친다.

## 핵심 네 IP 심화 · 조건이 바뀌면 무엇이 달라지는가

각 IP의 심화는 해당 입문의 블록도에서 시작한다. 아래 표는 처음 집필한 심화 네 장의 설계다. 각 장은 평소 상태를 한 장면으로 되짚고, 조건 하나가 달라졌을 때 어느 블록이 무엇을 감지하며 출력이 어떻게 달라지는지 따라간다. 마지막에는 제조사 자료에서 그 상태의 유지·해제 또는 다음 판정을 읽는다.

| 장 | 먼저 이해할 변화 | 한 단계 더 깊이 읽을 동작 | 그림과 원문에서 확인할 끝점 |
|---|---|---|---|
| Charger | 어댑터 쪽 전압이 내려가는 경우와 입력전류가 설정 상한에 이르는 경우를 나눠 본다. 입력전압 조절(IVR)과 입력전류 조절(ICR)이 각각 어떤 양을 감시하는지 짚고, 충전전류 목표와 실제 배터리 전류를 구분한다. | 입력 과전압 보호(OVP, Overvoltage Protection)를 별도 장면으로 둔다. 입력 조절 중 전력이 계속 전달되는 모습과 과전압 감지 후 해당 칩이 입력 경로를 처리하는 모습을 비교한다. | 같은 VBUS·SYS·BAT 그림에서 감지점, 조절 대상, 전력 경로, 복귀 조건을 읽는다. TI BQ25890/2의 VINDPM·IINDPM 및 입력 과전압 절을 기준으로 삼고, S2MF301의 IVR·ICR 표기는 V19에서 확인한다. 상태 비트 이름만으로 두 제품의 제어 방식이나 임계값이 같다고 추론하지 않는다. |
| FG | 부하를 걸었을 때와 줄였을 때의 단자전압 변화를 본다. 순간 전압 변화, 그동안 흐른 전하량, FG가 보고한 SOC를 같은 시점에 구분한다. | 전류 누적에 오차가 쌓일 수 있는 이유에서 출발해 전압 기반 추정이 어떤 정보를 보태는지 읽는다. 이어 완충 용량 추정치가 변하면 같은 잔여 용량의 의미가 어떻게 달라지는지 설명한다. | MAX17260 그림 2에서 센스 입력·전하 누적·전압 기반 추정·보고값을 따라간다. 특정 시점의 SOC 보정량이나 갱신 시각은 해당 제품 문서가 뒷받침하는 범위에서만 다룬다. |
| MUIC | 커넥터가 연결된 시점, 종류를 판정한 시점, 신호 스위치 경로를 선택한 시점을 나눈다. ID 저항을 읽는 경우와 D+/D−에서 충전 포트를 검출하는 경우를 각각 확대한다. | 검출 중인 상태와 판정 완료 후 경로를 비교하고, 분리되었을 때 어떤 연결 상태와 경로가 해제되는지 따라간다. 미지원 액세서리의 처리는 문서에서 상태와 동작을 함께 확인한 제품에 한해 덧붙인다. | TSU6721 블록도와 포트 검출 자료에서 핀, 검출 결과, 선택된 스위치, 분리 통지를 대조한다. 감지 중에 읽는 선과 연결 후 실제 신호가 지나는 선을 따로 표시한다. |
| PDIC | 정상 계약의 Request·Accept·PS_RDY를 짧게 되짚은 뒤, 기존 계약 중 새 요청이 거절된 경우를 읽는다. 요청한 조건, 현재 유효한 계약, VBUS 관측값을 구분한다. | 협상 거절과 Hard Reset에 따른 전원 복구를 서로 다른 사건으로 다룬다. 재설정 전후의 계약 상태와 전원 전환을 시간 순서로 연결한다. | USB-IF PD 규격에서 고정 전원·기존 명시적 계약이라는 조건을 명시하고 해당 판의 메시지·상태 절을 기록한다. MAX77958 문서에서 칩이 보고하는 상태를 대조하며 프로토콜 사건과 실제 포트 전압은 별도 줄에 둔다. |

**집필 완료 기준.** 각 장에는 같은 핀 위치를 유지한 전후 그림, 바뀐 조건과 그대로 둔 조건, 측정값·판정·출력의 대응, 해당 동작을 확인할 원문 절이나 그림을 갖춘다. 감지 임계값과 복귀 조건이 서로 다르면 해당 제품 기준으로 각각 적는다. 원문으로 확인할 수 없는 시간이나 내부 처리는 편집 메모에 남긴다. 예제나 문제 없이 정지 그림과 캡션만으로 동작을 설명한다. 네 장을 갖춘 뒤 IP 사이의 전력 경로와 시스템 주제로 넘어간다.

## 핵심 IP 심화 이후에 추가할 주제

| 후속 주제 | 기초 개념과 동작을 설명하는 순서 |
|---|---|
| Power Path | 전원과 부하 → 시스템 전원(SYS) → 경로 스위치. 케이블 연결 상태에 따라 어느 경로로 시스템에 전력이 공급되는지 표시한다. |
| OTG | 전력을 공급하는 쪽과 받는 쪽 → 부스트 회로 → USB 전원선(VBUS). 배터리에서 외부 기기로 이어지는 전력 방향을 보여 준다. |
| 직접 충전 | 커패시터의 전하 저장 → 스위칭에 의한 전하 이동 → 변환비 → 조절 가능한 PD 전원(PPS)과의 연동. |
| Power Meter·ADC | 측정 지점 → 연속 파형 → 샘플링 → 디지털 값과 단위. 파형 위에 실제로 값을 읽는 시점을 표시한다. |
| IRQ·상태 전달 | 사건 발생 → 상태 기록 → 인터럽트 알림 → 프로세서의 상태 읽기. 사건 시각과 로그 시각을 한 시간축에 표시한다. |
| 보호 회로 | 감시 핀 → 허용 범위와 감지 시간 → 전류 제한 또는 경로 차단 → 복귀 조건. 입력·배터리·출력 보호의 위치를 구분한다. |
| 플래시 LED | LED 전류 → 점등 시간 → 타임아웃. 지속 점등과 플래시 펄스의 전류 파형을 보여 준다. |
| USB 보조 LDO | 입력전압과 목표 출력전압 → 피드백 → 필요한 입출력 전압차. 전압을 유지할 수 있는 범위를 나타낸다. |

블록 구성은 제품별로 표시한다. 공통 개념도에는 기능 사이의 관계를, 실제 부품 그림에는 데이터시트의 회로 위치와 출처를 붙인다. IRQ는 여러 IP가 공유하는 관측 주제로 편성한다.

## 참고 프로젝트에서 가져올 설계

| 참고 프로젝트에서 볼 요소 | IFPMIC 화면과 구현 방식 | 구현 후 확인할 동작 |
|---|---|---|
| [SemiBooks](https://semi.euiyun.com/)의 읽는 순서와 장면 바로가기 | 첫 화면의 네 IP 이름을 각 장으로 연결한다. 장 안에서는 용어 정의 바로 아래에 주석 그림을 배치한다. 각 절에 고정 앵커를 두고 목차와 그림 바로가기가 같은 절을 가리키게 한다. | ‘입력전류’ 링크를 바로 열었을 때 첫 화면에서 정의와 측정 위치를 함께 읽을 수 있다. |
| [물리 실험실](https://euiyun.com/projects/physics/)의 조건 변경, 단위가 있는 그래프, 모델 가정 펼치기 | MDX 본문에 기본 상태의 그림과 캡션을 먼저 표시한다. 조작 가능한 그림만 TypeScript로 활성화한다. 선택한 단계나 입력값을 한 곳에 보관하고 SVG 표시와 캡션을 함께 갱신한다. 후속 파형 편의 그래프에는 축 이름과 단위를 붙이고 계산 가정은 그림 아래에서 펼친다. | 조건을 바꾸면 강조된 경로·수치·설명이 같은 상태를 가리킨다. 조작하지 않아도 기본 상태의 의미가 보인다. |
| [Korea Privacy Dev Guide](https://euiyun.com/projects/privacy-guide/)의 주제별 기술 문서 구성 | Starlight 사이드바의 첫 묶음을 단말 내 IFPMIC 위치와 역할 소개와 핵심 네 장으로 구성한다. 각 절의 첫 정의에 한국어 이름·영문·약어를 함께 적어 검색에 노출한다. 제조사 원문 링크는 해당 도식의 캡션에 붙인다. | ‘연료게이지’와 ‘Fuel Gauge’ 어느 쪽으로 검색해도 FG 정의에 도달하고 그 자리에서 근거 문서를 열 수 있다. |

### 웹 확장 시 선택할 그림 동작

| 장 | 첫 화면 | 독자가 조작할 때 바뀌는 부분 |
|---|---|---|
| Charger | 입력·시스템·배터리 사이의 전력 경로를 표시한다. | 입력 제한 또는 충전 제어 블록을 선택하면 조절하는 물리량과 해당 경로가 강조된다. |
| FG | 측정 입력, 잔량 추정 블록, SOC 출력을 표시한다. | 블록을 선택하면 그곳에서 얻는 값과 다음 블록으로 전달되는 값이 표시된다. |
| MUIC | 커넥터 핀, 감지 회로, 내부 스위치를 고정된 위치에 그린다. | 연결 상태를 선택하면 해당 칩에서 감지에 쓰는 핀과 선택된 신호 경로를 선 모양과 라벨로 강조한다. |
| PDIC | CC 핀, 연결 감지부, PD 송수신·제어부와 VBUS를 표시한다. | 블록을 선택하면 신호가 오가는 경로와 해당 블록의 역할을 설명한다. |

좁은 화면에서는 본문·그림·조작부를 세로로 배치한다. 단계 이동에는 키보드로 작동하는 버튼을 사용하고, 방향키는 그림 조작부에 포커스가 있을 때 처리한다.

## 권장 기술 스택

| 역할 | 선택 | 이유 |
|---|---|---|
| 교재·탐색 | Astro + Starlight, Markdown | 기존 표·출처·코드 탐색 경로를 옮기고 한국어 목차와 검색을 제공한다. |
| 실습이 있는 장 | MDX + TypeScript | 같은 페이지에 조작부를 넣고 계산 모델과 화면 표시를 분리한다. 각 장의 조작부는 위에 정한 상태 선택 또는 시간 탐색에 맞춘다. |
| 도식 | Mermaid, SVG | probe·IRQ 순서는 빌드 시 렌더링한 Mermaid, 전력 경로와 전류 그래프는 같은 모델 값으로 갱신하는 SVG로 표현한다. |
| 실습 검증 | Vitest, 후속 Linux C·KUnit | 브라우저 계산의 단위·경계값을 검증하고, 심화 과정에서는 드라이버 변환 함수와 오류 경로를 독립적으로 실행한다. |
| 배포 후보 | GitHub Actions + GitHub Pages | 저장소의 문서와 모델을 함께 검토하고 정적 사이트로 배포한다. |

HTML + JavaScript는 단일 실험에 간결하지만 장 수가 늘면 목차·검색·출처 관리를 직접 구성해야 한다. SvelteKit은 실험 화면 간 상태 공유가 커질 때 검토한다. 첫 버전의 사용자 입력과 계산은 브라우저에서 끝나므로 서버·DB 운영 비용이 발생하지 않는 구성을 선택한다.

공식 문서: [Starlight](https://starlight.astro.build/) · [Astro의 GitHub Pages 배포](https://docs.astro.build/en/guides/deploy/github/).

## 콘텐츠 통합 방식

기존 IFPMIC 프로젝트 소스 v1.3을 이관 기준으로 삼는다. 원문 색인은 한 곳에서 관리하고 각 장은 기존 근거 ID를 참조한다. S는 공식 원문, V는 공개 벤더 트리 사례, U는 기존 참고 노트다. 각 항목에 부품·문서판 또는 커밋·절·그림 번호를 기록한다. 교육용 가정과 합성 로그는 따로 표시한다. 본문의 공통 설명은 여러 IFPMIC IC의 공개 제조사 자료에서 같은 기능을 대조해 작성한다. 비교한 부품명과 근거 ID를 함께 기록한다. 단일 기능 IC 자료는 해당 원리를 보충하는 데 쓰고, 한 제품에서만 확인한 핀 이름·통합 구조·제어 방식에는 그 제품명을 붙인다.

추가 시각 참고 후보는 [공유된 Claude Artifact](https://claude.ai/artifact/Cy2d8Vn63CnzCtonA1LSah)다. 실행 화면은 확인하지 못했다. 위 단계별 그림과 조작 방식은 이 교재의 설계안이다.

### 공통 동작과 제품별 구현을 판정하는 방법

편집 원고에는 주요 주장마다 ‘설명할 내용 · 비교한 부품과 문서 위치 · 각 원문이 직접 보여 주는 범위 · 교재의 표현’을 기록한다. 기능표로는 탑재 여부를, 블록도로는 그 그림에 표시된 연결을, 동작 설명으로는 해당 조건에서의 제어 순서를 확인한다. S39와 S49는 같은 TSU6721에 대한 두 문서이므로 이 부품의 설명을 보강한다. 여러 제품에서 역할만 일치하면 역할까지 공통으로 서술하고, 검출 순서나 회로 배치까지 확인된 제품에는 부품명을 붙인다. 독립형 기능 IC의 그림은 원리 설명과 원문 표기 읽기에 활용한다.

개념도에는 ‘기능 관계’를 표시하고 선마다 ‘전력 공급’, ‘전압 감지’, ‘상태 보고’처럼 의미를 적는다. 여러 칩의 공통 기능을 모은 그림에서 설명을 위해 나눈 상자는 논리적 역할을 뜻한다. 실제 칩 경계·외부 핀·내부 배선은 특정 부품 원문에서 확인한 제품 그림에 표시한다.

## 교재 자료 수집처와 IP별 원문 지도

집필의 출발점은 ChatGPT IFPMIC 프로젝트에 등록된 **IFPMIC_project_sources.md v1.3**이다. 이 파일은 10절에 제조사·Linux·AOSP·USB-IF 원문, 11절에 S2MF301·NU2111A 보드 코드, 12절에 기능별 공식 문서, 13절에 IP별 하드웨어 설명을 모아 두었다. 회로와 파형을 그릴 때는 13.12절의 그림 번호 색인을 먼저 연다. 아래 링크는 GitHub에서 교재를 읽는 사람도 원문을 열 수 있도록 공개 주소로 정리했다.

### 기존에 수집한 자료

전체 개요는 S01 [Silicon Mitus Interface PMIC 제품군](https://www.siliconmitus.com/main/products/list.asp?seq=26)의 기능표에서 시작한다. 각 장에는 다음 원문을 우선 사용한다.

| 교재 장 | 공개 원문과 기존 소스 ID | 집필에 사용할 부분 |
|---|---|---|
| Charger | S33 [TI BQ25890/2](https://www.ti.com/lit/ds/symlink/bq25890.pdf) · S47 [TI SLUAAC9 · Understanding Power Module Operating Limits](https://www.ti.com/lit/pdf/sluaac9) | BQ25890의 기능 블록도에서 입력·SYS·배터리 위치를 잡고 IINLIM, ICHG, VREG로 상한·목표를 설명한다. Charger HW 심화에서는 BQ25890의 Q2·Q3·SW·SYS와 SLUAAC9 §2 그림 2-1의 인덕터 전류를 대조한다. |
| Fuel Gauge | S53 [ADI/Maxim MAX17260 데이터시트](https://www.analog.com/media/en/technical-documentation/data-sheets/max17260.pdf) · S37 [TI SLUA450 · Impedance Track](https://www.ti.com/lit/an/slua450/slua450.pdf) | 센스 저항의 위치부터 전류 측정과 잔량 추정을 연결한다. ModelGauge와 Impedance Track의 설명에는 해당 제조사와 제품군을 표시한다. |
| MUIC·BC1.2 | S39 [TI TSU6721](https://www.ti.com/lit/ds/symlink/tsu6721.pdf) · S49 [TI SLVA665 · TSU6721 Accessory and Charger Detection Flow](https://www.ti.com/lit/an/slva665/slva665.pdf) | TSU6721의 ID 감지와 신호 스위치를 읽고 SLVA665 §2 그림 4에서 D+/D− 검출 순서를 가져온다. |
| PDIC · Type-C·USB PD | S42 [MAX77958 PD 컨트롤러](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77958.pdf) · S41 [TI TUSB320](https://www.ti.com/lit/ds/symlink/tusb320.pdf) · S50 [ST AN5164 · STEVAL-USBPD45C 전원 어댑터](https://www.st.com/resource/en/application_note/an5164-stevalusbpd45c-45-w-usb-typec-power-delivery-adapter-stmicroelectronics.pdf) | TUSB320은 CC 핀과 플러그 방향, 후속 파형 편에서 AN5164 그림 25는 실제 PD 메시지의 시간 순서를 설명하는 데 쓴다. |
| Power Path·OTG·USB 보조 LDO | S32 [Maxim MAX77860](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77860.pdf) · S48 [ADI/Maxim MAX77818 데이터시트](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77818.pdf) | MAX77860의 순방향 벅·역방향 부스트·SAFEOUT 회로와 MAX77818의 CHGIN/WCIN 경로를 읽어 전력 방향을 그린다. |
| 직접 충전·PPS | S56 [TI SLYT743 · The architecture of a switched-capacitor charger](https://www.ti.com/lit/an/slyt743/slyt743.pdf) · S51 [TI BQ25960 데이터시트](https://www.ti.com/lit/ds/symlink/bq25960.pdf) · S52 [TI TPS25751 데이터시트](https://www.ti.com/lit/ds/symlink/tps25751.pdf) | SLYT743 그림 2~3의 커패시터 접속, BQ25960 그림 8-1의 시스템 경로, TPS25751 그림 9-14~15의 PPS 전압과 메시지를 차례로 연결한다. |
| Power Meter·ADC·IRQ | S34 [ADI LTC4162-L](https://www.analog.com/media/en/technical-documentation/data-sheets/ltc4162-l.pdf) · V18 [채널 선택과 결과 변환](https://github.com/kevios12/android_kernel_samsung_a556b/blob/cb5524e4f3acf18c9bdc144a738cc4c98112ae82/drivers/battery/charger/s2mf301_charger/s2mf301_pmeter.c#L136-L215) · V19 [IVR·ICR 상태 마스크](https://github.com/kevios12/android_kernel_samsung_a556b/blob/cb5524e4f3acf18c9bdc144a738cc4c98112ae82/drivers/battery/charger/s2mf301_charger/s2mf301_charger.h#L180-L187) | LTC4162-L 계측 채널에서 측정 지점을 잡고, S2MF301 공개 코드로 채널 선택·값 변환과 인터럽트 처리 시점을 설명한다. |
| 보호 회로 | S46 [TI TPD6S300A](https://www.ti.com/lit/ds/symlink/tpd6s300a.pdf) · S58 [TI BQ297xx 단일 셀 팩 보호 IC 데이터시트](https://www.ti.com/lit/ds/symlink/bq2970.pdf) | 커넥터 CC/SBU 보호 위치와 배터리 팩의 차단 FET 위치를 각각 그린다. BQ297xx 그림 9-6에서 감지와 출력 전환 시점을 읽는다. |
| 플래시 LED | S54 [TI LM3644 데이터시트](https://www.ti.com/lit/ds/symlink/lm3644.pdf) | Flash/Torch 모드의 전류 파형과 점등 시간을 설명한다. |

### 추가한 HW 절에서 원문으로 찾아가기

| 교재 절 | 원문에서 확인할 위치 |
|---|---|
| [Charger · 벅 스위칭](../src/content/docs/deep/charger.md#벅-스위칭--sw에서-sys까지) | S33의 [기능블록도](https://www.ti.com/lit/ds/symlink/bq25890.pdf#page=18)에서 SW 양쪽의 Q2·Q3와 외부 인덕터를 찾고, S47의 [그림 2-1](https://www.ti.com/lit/pdf/sluaac9)에서 두 구간을 대조한다. |
| [Charger · 초기 충전](../src/content/docs/deep/charge-completion.md) | S33의 [Battery Charging Profile](https://www.ti.com/lit/ds/symlink/bq25890.pdf)에서 BAT 전압 구간과 예비 충전전류를 읽는다. |
| [FG · 측정과 결과 갱신](../src/content/docs/deep/fuel-gauge.md#fg-값을-두-번-읽으면-두-번-측정한-걸까) | ADI MAX17260 FAQ의 [ADC 측정 주기](https://ez.analog.com/power/battery-management-system/a/documents/do7110/max17260-sampling-rate)와 [Hibernate 중 레지스터 갱신](https://ez.analog.com/power/battery-management-system/a/documents/do7111/can-the-max17260-registers-be-read-while-in-hibernate-mode)을 대조한다. |
| [MUIC · 온저항](../src/content/docs/deep/muic-switch.md#연결된-스위치에도-왜-저항이-있을까) | S39 [TSU6721](https://www.ti.com/lit/ds/symlink/tsu6721.pdf)의 USB & UART Switch Electrical Characteristics 표에서 USB 단자 쌍과 시험 조건을 확인한다. |
| [PDIC · VBUS 방전](../src/content/docs/deep/pdic.md#공급을-끊은-뒤-vbus에-남은-전하는-어디로-갈까) | [STUSB4710 §2.3, §3.6](https://www.st.com/resource/en/datasheet/stusb4710.pdf)에서 공급 제어, 외부 방전 제어, 포트 전압 감시 핀을 구분한다. |

심화 절에서는 S04 [Linux v6.12 power_supply class](https://docs.kernel.org/6.12/power/power_supply_class.html)로 속성과 단위를 확인하고, S20 [AOSP Health](https://source.android.com/docs/core/perf/health)로 Android 관측 경로를 연결한다. 직접 충전의 보드 배치는 S30 [NU2111A V1.0, 1쪽 그림 1](https://www.nuvoltatech.com.cn/uploads/92567801_1755850958.pdf)을 참고한다.

### 추가 수집 경로와 순서

1. **집필자용 전기 기초 참고.** [OpenStax 전위차 §19.1](https://openstax.org/books/college-physics-2e/pages/19-1-electric-potential-energy-potential-difference)과 [전류 §20.1](https://openstax.org/books/college-physics-2e/pages/20-1-current)에서 정의와 단위를 확인한다. 본문 그림에는 해당 IP의 측정 위치와 단위를 표기한다.
2. **Charger.** [TI BQ25890 제품 문서](https://www.ti.com/product/BQ25890)에서 최신 데이터시트의 개정판을 확인하고 [BQ25890EVM-664 평가 보드](https://www.ti.com/tool/BQ25890EVM-664)에서 사용자 가이드와 회로도를 수집한다. 칩의 기능 블록도와 보드의 측정 단자를 대응시키는 데 쓴다.
3. **FG·MUIC·PDIC.** [ADI MAX17260 자료실](https://www.analog.com/en/products/max17260.html)에서 센스 회로·기술 문서를, [USB-IF Document Library](https://www.usb.org/documents)에서 Battery Charging, Type-C, USB Power Delivery 규격을 찾는다. 규격의 전류·타이밍을 인용할 때는 해당 판의 절과 표까지 확인한다.
4. **제품별 공백.** S2MU106 상세 전기 사양과 errata는 기존 색인에서 미확보다. S2MF301 공개 트리도 특정 보드의 구현 근거로 사용한다. 제품별 임계값과 복귀 조건은 해당 부품·리비전의 제조사 문서를 확보한 뒤 반영한다.

새 자료는 문서명·제조사·부품·개정판·공개 URL·사용할 절이나 그림·연결할 교재 장을 함께 기록한다. 파형에는 데이터시트 실측, 평가 보드 측정, 교육용 모델 중 출처를 표시한다. Euiyun Lab과 Claude Artifact는 시각적 표현을 검토하는 별도 참고 항목으로 둔다.

## IFPMIC 학습자료 전용 AI 집필 지침

### 참고 글에서 읽어낸 설명 방식

| 원문에서 관찰한 방식 | IFPMIC에서 적용할 편집 결정 |
|---|---|
| [Bartosz Ciechanowski, Mechanical Watch](https://ciechanow.ski/mechanical-watch/)는 움직이는 시계 전체를 먼저 보여 주고, 동력원인 스프링으로 좁힌다. 풀리는 스프링에 배럴을 더하면서 그 부품이 필요한 이유가 드러난다. | 장 첫 그림에는 단말 안에서 IP의 위치를 표시한다. 이어 한 경로만 확대하고, 앞 장면에서 설명할 수 없었던 동작을 다음 부품의 등장 이유로 삼는다. 부품 이름은 그림에서 처음 쓰이는 자리에 붙인다. |
| [Bartosz Ciechanowski, Sound](https://ciechanow.ski/sound/)는 눈에 보이지 않는 충돌을 순간 강조하고, 입자 수를 고정한 채 상자 크기를 바꿔 충돌 빈도와 압력의 관계를 보여 준다. 입자 모양과 재생 속도의 단순화도 밝힌다. | 한 장면에서 바뀌는 조건 하나와 고정한 조건을 먼저 정한다. 눈에 보이지 않는 전류·메시지·샘플링은 방향, 시점, 단위를 가진 표식으로 나타낸다. 시간축을 늘렸거나 파형을 단순화했다면 그림 바로 아래에 쓴다. |
| 추가 참고 자료인 [Red Blob Games, Introduction to A*](https://www.redblobgames.com/pathfinding/a-star/introduction.html)는 경로 탐색 결과를 먼저 보여 주고, 탐색 범위·이전 위치·비용을 단계적으로 도입한다. | 다음 장면에서도 같은 핀과 배선의 위치를 유지한다. 새로 필요한 정보 한 층만 더해 독자가 이전 그림과 달라진 부분을 바로 찾게 한다. |

### 한국어 교정·교열·윤문

한 장을 읽고 독자가 구분해야 할 두 대상을 먼저 짚는다. 충전 완료와 보고 잔량처럼 서로 다른 블록의 판단이라면 문단을 나누고, 각 문단의 첫 문장에 판단 주체를 밝힌다.

- **교정**에서는 조사·띄어쓰기·주술 호응을 살핀다. 그림과 본문에서 핀 이름, 전압·전류의 단위, 충전·방전 부호를 대조한다.
- **교열**에서는 조건과 시간 순서를 확인한다. 어떤 핀에서 무엇을 측정했고, 어느 회로가 판단했으며, 그 결과 어떤 출력이 바뀌었는지 독자가 따라갈 수 있게 쓴다. 조건부 동작의 ‘할 수 있다’와 임계값의 ‘초과·이상’은 기술적 의미에 따라 유지한다.
- **윤문**에서는 ‘끝점’, ‘경로를 읽는다’처럼 여러 뜻으로 쓰인 말을 문맥에 맞게 풀어 쓴다. 그림 아래에는 본문 요약을 반복하기보다 독자가 먼저 볼 핀이나 두 선의 차이를 짚어 준다. 원문의 레지스터 이름, 수치, 단위, 출처는 교정 전후에 다시 대조한다.

문서·문단·문장 순으로 검토하는 방법은 [nyjin/humanizer-ko의 교정 지침](https://github.com/nyjin/humanizer-ko/blob/main/skills/korean-proofreader/SKILL.md)을, 번역투와 의미 보존을 함께 살피는 방법은 [airoasting/korean의 윤문 지침](https://github.com/airoasting/korean/blob/main/SKILL.md)을 참고한다.

### 원고를 생성할 때 AI에 전달할 지시문

> 전자·컴퓨터공학 전공 수업을 들었고 IFPMIC는 처음인 신입사원에게 지정된 IP를 한국어로 설명한다. 첫 문단에서 블록의 역할과 그 안에서 처음 만나는 개념을 연결한다. 전압·전류·저항은 익숙한 용어로 쓰고, 회로 관계식이 동작 해석에 필요할 때만 그 자리에서 짧게 풀어 쓴다. 입력은 장 이름, 설명할 동작, 해당 부품의 원문 ID·절·그림 번호다. 처음에는 단말에서 볼 수 있는 현상 한 문장과 전체 위치도를 제시한다. 이어서 동작을 이해하는 데 필요한 최소 회로로 확대한다. 설명할 때는 먼저 원문 그림에서 읽어야 할 상자나 선을 지정한다. 그 연결을 이해하는 데 필요한 동작까지만 서술하고, 필수인 경우에만 상태 변화를 보여 준다. 첫 그림에 표기 관례와 관측의 끝점을 적고 마지막에 한국어 이름과 원문 라벨의 대응표를 붙인다. 공통 동작의 근거는 주장별로 대조하고 기능 관계도와 제품 그림을 구분한다. 전문 용어와 약어는 그 개념이 처음 필요한 문장에 풀어 쓴다. 첫 교재는 여러 IFPMIC의 공개 자료를 대조해 확인한 공통 블록과 그 입출력을 중심으로 작성한다. MUIC와 PDIC는 각 장을 독립적으로 읽을 수 있게 하고 겹치는 기능만 짧게 짚는다. 파형과 타이밍 해석은 다음 단계 원고에서 다룬다.
>
> 출력은 도입 문단, 장면별 본문과 그림 명세, 마지막 전체 흐름 요약, 원문 근거 순서다. 그림 명세에는 고정할 요소, 새로 강조할 요소, 화살표의 의미, 핀 이름·단위, 기본 상태의 캡션을 적는다. 캡션은 무엇이 왜 바뀌는지 한 문장으로 설명한다. 독자는 정적인 본문과 그림만으로도 끝까지 읽을 수 있어야 한다. 블록이나 경로를 선택하는 조작은 선택 사항이다.
>
> 설명은 직접 서술하고 예제·문제·퀴즈는 제외한다. 제품 고유의 임계값·타이밍·감지 방식에는 근거를 붙인다. 원문이 없는 수치나 동작은 원고에서 보류하고 편집 메모에 남긴다. 개념도, 교육용 파형, 제조사 실측 그림에는 각각 성격을 표시한다.

### 네 장의 장면 전개

| 장 | 첫 장면에서 마지막 장면까지의 설명 |
|---|---|
| Charger | 단말이 켜진 채 배터리가 충전되는 모습을 전력 경로도로 보여 준다. 입력과 배터리의 측정점을 확대하고 SYS 분기를 덧붙인다. 마지막에는 각 제어 블록에 충전전류와 충전전압 목표를 표시한다. |
| FG | 화면의 잔량(%)은 도입 장면으로만 쓰고 본문에서 다루는 출력은 FG가 보고한 SOC임을 첫 그림에 명시한다. 배터리 옆 센스 저항으로 확대한다. 양단 전압차에서 전류로, 일정 시간 동안의 전류에서 전하량 변화로 이어 간다. 마지막에는 직접 측정한 값과 모델이 추정한 SOC에 각각 라벨을 붙인다. |
| MUIC | 액세서리 연결에서 커넥터 핀으로 확대한다. 대상 칩의 감지 경로를 먼저 강조한 뒤 판정 결과에 따라 내부 스위치가 연결한 경로를 겹쳐 보여 준다. 감지 신호와 실제 데이터 경로에는 서로 다른 선 모양과 이름을 쓴다. |
| PDIC | 케이블 연결에서 CC 핀으로 확대한다. 연결 감지부와 협상 제어부의 역할을 각각 표시하고, VBUS를 통해 공급되는 전력과 계약 조건의 관계를 전체 그림에서 보여 준다. |

편집자는 각 장면의 캡션을 그림과 대조한다. 캡션에서 말한 변화가 정지 화면에서도 보이는지, 앞뒤 그림에서 같은 핀·단위·부호를 유지했는지, 마지막 관측값이 어느 회로 동작에서 나왔는지 원문까지 따라갈 수 있는지 확인한다.

## AI 학습자료 제작

각 장의 원고에 핵심 개념, 용어의 첫 정의, 회로 위치, 공통 원리, 칩별 동작 조건과 원문 근거를 기록한다. AI는 위 집필 지침과 이 원고를 바탕으로 쉬운 한국어 설명, 그림 옆 주석, 정적 캡션을 작성한다. 단계별 동작 대본과 음성 해설은 해당 형식을 선택한 장에서 추가한다. Charger에는 전력 경로 그림, FG에는 측정·추정 블록도, MUIC에는 감지·신호 경로도, PDIC에는 CC 신호와 VBUS 전력 경로도처럼 해당 개념을 가장 잘 드러내는 형식을 사용한다.

편집자는 회로 연결과 화살표를 원문에 대조하고 그래프의 축·단위·부호·시점을 확인한다. 모의 파형에는 모델의 가정을, 실측 파형에는 부품과 측정 조건을 표시한다.

### 제작 순서와 완료 기준

| 단계 | 산출물 | 검토 방법과 완료 판단 |
|---|---|---|
| 1. 원고 기술 검토 | 네 장의 본문, 정적 개념도와 캡션, 주장별 근거 기록, 장 끝 원문 대응표 | 편집자가 링크의 원문 그림을 열어 블록명·핀·방향·관측점을 하나씩 대조한다. 원문보다 구체적으로 그린 내부 구조는 단순화하거나 근거가 있는 제품 그림으로 한정한다. 본문 각 절이 해설하는 상자나 선을 짚을 수 있으면 입문 범위에 맞다. |
| 2. 첫 웹 배포 검토 | 검토한 원고를 담은 정적 읽기 화면 | 조작 없이도 각 장의 입력부터 끝점까지 읽히는지, 원문 대응 링크가 열리는지, 좁은 화면에서도 라벨과 범례가 읽히는지 확인한다. 네 장의 정적 자료가 이 기준을 충족하면 첫 배포가 가능하다. |
| 3. 선택 확장 검토 | 이해를 돕는 경로 강조나 상태 선택, 필요할 때 음성 해설 | 정지 그림을 번갈아 보는 부담이 큰 장부터 채택한다. MUIC에서 상태를 선택했을 때 감지 경로·선택 경로·캡션이 함께 바뀌는지 검토한다. 실제로 넣은 조작만 키보드·모바일에서 확인한다. 계산 모델 검증은 계산을 도입하는 후속 단계에서 수행한다. |

## 집필·배포 기록과 후속 계획

1~7은 집필한 순서다. 이후 보강한 벅 스위칭은 기존 Charger 심화에 포함했다. 8은 후속 집필 주제다.

1. 단말 내 IFPMIC 위치와 역할 소개 다음에 **Charger → FG → MUIC → PDIC** 순으로 핵심 네 장을 집필한다. 장마다 기초 용어, 동작 설명, 주석 그림, 원문 근거를 갖춰 첫 교재로 공개한다.
2. 다음 단계에서 같은 블록도에 관측 위치를 표시하고 Charger의 CC·CV 곡선, FG 전류와 누적 전하량 그래프, PD 메시지와 VBUS 파형을 읽는 방법을 다룬다.
3. 핵심 IP 심화 네 장을 집필한다. Charger의 입력 조절과 보호, FG의 추정 보정, MUIC의 판정과 경로 해제, PDIC의 협상 거절과 전원 복구 순으로 조건 변화와 관측 결과를 연결한다.
4. 후속 주제는 Power Path·OTG, 직접 충전·PPS, Power Meter·ADC, IRQ·보호 순으로 확장한다. 이어 플래시 LED와 USB 보조 LDO를 각각 독립된 장으로 집필한다. 플래시 장은 밝기 설정부터 점등·타임아웃까지, LDO 장은 CHGIN에서 USB PHY까지 출력 전압이 유지되는 조건을 다룬다.
5. Linux·Android로 넘어가기 전 하드웨어 판정을 네 장으로 보강한다. Charger에서는 입력 제한과 정상 CV를 구분해 종료·재충전을 읽고, FG에서는 VE·VR과 0%를 팩 차단 및 Charger 완료와 대조한다. MUIC는 같은 액세서리에서 자동·수동·열림 경로를, PDIC는 같은 역할에서 CC 방향과 DRP 초기 연결을 따로 그린다.
6. 네 IP의 기능도에 감지점과 제어 대상을 표시한다. FG는 검출 저항과 두 감지선, Charger는 팩 NTC와 칩 온도, MUIC는 ID 저항과 ADC, PDIC는 플러그 방향에 따른 CC와 VCONN을 다룬다. 플래시 장에는 VIN 감지와 LED 전류 조절을 추가한다. Power Path 장에서는 방전 상태의 Type-C 연결 감지부터 외부 입력이 SYS에 전력을 공급하는 지점까지 이어 읽는다.
7. 하드웨어 심화 네 절에서는 독자가 그림에서 동작의 근거를 찾도록 한다. PDIC 절에서는 공급 스위치가 열린 뒤 VBUS가 방전되는 경로와 포트 전압을 감지하는 핀을 짚는다. Charger 절에서는 BAT 전압이 오르면서 충전 단계와 전류가 어떻게 바뀌는지 읽는다. FG 절에서는 ADC 측정, 결과 갱신, 호스트 읽기 시점을 한 시간축에서 구분한다. MUIC 절에서는 선택한 USB 신호선의 두 단자를 온저항 특성표에서 찾는다. 각 그림 곁에는 해당 부품의 공개 자료를 연결한다.
8. Linux·Android 심화 절에서 공개 드라이버의 sysfs 읽기 경로, 상태 통지와 단위 변환을 하드웨어 관측점과 연결한다.

### 코드북에서 네 IP를 읽는 방법

FG를 첫 장으로 집필한다. 네 장은 아래에서 정한 질문으로 시작해 각 행의 끝점까지 코드를 따라간다. 각 장에는 하드웨어 편의 대응 절, a56x MX 소스에서 처음 펼칠 파일·함수·줄 번호, 독자가 마지막에 확인할 값을 적는다. 아래 경로는 `exynos/device/mx/mx8855/drivers/` 기준이다.

| IP와 첫 질문 | 처음 펼칠 MX 소스 | 독자가 끝에서 설명할 수 있는 것 |
|---|---|---|
| FG · 배터리가 보고한 80%는 FG 함수의 어느 값에서 왔을까? | `battery/common/sec_battery.c` 4198행과 7460–7473행, `battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` 1295–1297행 | FG 반환값과 배터리 저장값의 단위, 갱신 시점과 조회 시점. Android 화면까지의 연결은 장 끝 한 단락에서 다룬다. |
| Charger · 입력전류 상한과 배터리 충전전류 목표를 쓰면 각각 어느 설정이 바뀔까? | `battery/charger/s2mf301_charger/s2mf301_charger.c` 919–931행에서 두 property의 쓰기 분기를 나란히 읽고, 258행과 406행의 설정 함수로 이동한다. | 상위 호출자가 입력전류 상한과 배터리 충전전류 목표를 각각 어떤 property로 전달하는지 짚는다. 각 요청값을 받은 설정 함수가 레지스터 필드에 값을 쓰는 곳에서 설명을 마친다. |
| MUIC · 단말을 PC의 일반 USB 데이터 포트(SDP)에 꽂으면 어디서 포트 종류를 판정하고 어디서 USB 신호선을 연결할까? | `muic/slsi/s2mf301/s2mf301-muic.c` 1318행의 `s2mf301_muic_detect_dev_bc1p2()`와 880행의 `s2mf301_ops_com_to_usb()` | PC 연결부터 설명한다. BC1.2 검출 결과와 VBUS 상태로 SDP를 판정하는 분기에서 출발해, USB 데이터 경로를 선택하는 호출 조건과 스위치 설정을 추적한다. 충전 전용 포트(DCP)는 판정 결과를 짧게 비교할 때 다룬다. |
| PDIC · 케이블 연결을 감지한 뒤 새 전원 조건이 준비됐다는 사실은 어떻게 알까? | `usb/typec/slsi/s2mf301/s2mf301-usbpd.c` 4247행의 `s2mf301_check_port_detect()`, 1307–1314행의 `MSG_ACCEPT`·`MSG_PSRDY` 상태 처리 | 단말이 전력을 받는 Sink로서 고정 PDO 하나를 요청하는 경우를 다룬다. Type-C 연결 감지, 요청 수락(Accept), 전원 준비 완료(PS_RDY)를 순서대로 읽고, 상위 PD 정책 코드가 PS_RDY를 처리하는 지점에서 마친다. VBUS 전압과 배터리 충전전류의 측정 위치는 그림에 따로 표시한다. |

### Linux·Android 심화 첫 장 — FG의 SOC와 battery가 보고하는 SOC

첫 장은 S2MF301을 사용하는 a56x에서 시작한다. 이 코드북에서 A556이라고 부르는 분석 대상은 업로드한 MX 소스의 `a56x` 보드를 가리킨다. 독자의 목표는 `/sys/class/power_supply/battery/capacity`에서 출발해 값을 반환한 함수, 저장값을 갱신하는 경로, FG에서 단위가 바뀌는 줄을 스스로 찾는 것이다. 분석의 기준은 `exynos/device/mx/mx8855/`이며, `exynos/device/erd/erd8855/`는 8855 AP 개발 보드와의 차이를 설명할 때 참고한다.

**소스를 직접 확인하는 방법.** [Samsung Open Source](https://opensource.samsung.com/main)에서 `A556B`를 검색한다. 아래 버전이 함께 표시된 배포 항목에서 SM-A556B의 `SM-A556B_17_Opensource.zip`을 내려받는다. 압축을 풀고 `Kernel.tar.gz`를 해제하면 아래 경로로 코드를 찾아갈 수 있다.

| 모델 | 버전 | 배포 파일 |
|---|---|---|
| SM-A556B | A556BXXUIEZJ1 | `SM-A556B_17_Opensource.zip` |
| SM-A556E | A556EXXUIEZJ1 | `SM-A556E_17_Opensource_dts.zip` |
| SM-A556J | SCG27KDU1EZJ1 | `SM-A556J_JPN_17_Opensource_dts.zip` |
| SM-A556S | A556SKSUBEZJ1 | `SM-A556S_KOR_17_Opensource_dts.zip` |
| SM-A5560 | A5560ZHUIEZJ1 | `SM-A5560_CHN_17_Opensource_dts.zip` |

**첫 그림에서 비교할 두 값.** `s2mf301_get_rawsoc()`의 성공 반환값은 0.01% 단위다. 함수 끝에서 `fuelgauge->info.soc`에 10000 상한을 적용해 반환한다. `battery->capacity`는 배터리 드라이버가 FG에 일반 잔량을 요청해 갱신한 정수 %다. 예를 들어 함수가 8050(80.50%)을 반환하면, 추가 보정이 없는 일반 경로에서 FG는 이를 805(0.1% 단위), 이어 80(정수 %)으로 바꾸고 배터리 드라이버는 80을 저장한다. a56x에 적용되는 보정은 해당 빌드 설정과 보드 데이터를 대조해 설명한다. 스케일 조정이나 이전 잔량을 이용하는 처리는 각 분기의 활성 조건을 함께 적는다. sysfs가 이후 이 저장값을 읽는 시점과 완충 조건에서 100을 보고하는 분기도 그림에 표시한다.

아래 경로는 모두 `exynos/device/mx/mx8855/` 기준이며 줄 번호는 프로젝트에서 검토한 `Kernel.tar.gz` 기준이다. 다른 배포판에서 줄이 이동하면 같은 함수명과 property 분기로 찾는다.

| 독자가 따라갈 순서 | 파일과 줄 | 확인할 동작 |
|---|---|---|
| 1. sysfs가 요청한 배터리 값 | `drivers/battery/common/sec_battery.c` 7460–7473행, `sec_bat_get_property()` | 기본 경로는 저장된 `battery->capacity`를 반환한다. FULL 상태에서 코드의 추가 조건을 만족하면 100을 반환한다. 이 분기를 읽을 때 FG에 새로 요청하는 호출이 있는지 확인한다. |
| 2. 저장값의 갱신 | `drivers/battery/common/sec_battery.c` 4198행, `sec_bat_get_battery_soc_info()` 및 1969–1979행, `sec_bat_get_batt_capacity()` | 배터리 드라이버가 이름으로 지정한 FG에 일반 `POWER_SUPPLY_PROP_CAPACITY`를 요청한다. 조회에 성공하면 반환값을 저장하고, 호출 오류 시 이전 값을 유지한다. |
| 3. 이 보드에서 요청을 받는 FG | `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` 4813행 | EUR open r02의 `battery,fuelgauge_name`이 `s2mf301-fuelgauge`를 지정한다. |
| 4. FG가 요청별로 만드는 값 | `drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` 1295–1297행, `s2mf301_get_rawsoc()` 및 1862–1914행, 1957–1962행, `s2mf301_fg_get_property()` | RAW 요청은 `s2mf301_get_rawsoc()`의 결과를 반환한다. 일반 경로에서는 0.1% 단위 값을 정수 %로 바꾸고 설정에 따라 추가 처리를 거친다. `raw_capacity`라는 필드에 어느 단계의 값이 저장되는지도 대조한다. |

첫 그림에서는 FG를 읽어 배터리 저장값을 갱신하는 호출과, 나중에 sysfs 요청에 응답하는 호출을 두 시점으로 나눈다. 독자가 보고된 잔량의 출처와 단위를 위의 파일에서 다시 찾을 수 있으면 첫 장의 목표를 충족한다.

**Android 화면의 배터리 %.** FG 장 끝에 한 단락으로 연결한다. AOSP의 기본 경로에서는 Health 계층이 설정된 `capacity` 경로에서 잔량을 읽고, `BatteryService`가 해당 레벨을 전달하면 SystemUI가 상태 표시줄에 쓸 백분율을 구한다. 이 설명의 범위는 AOSP의 표시 경로이며, a56x에서 직접 추적한 범위는 커널의 `battery/capacity`까지다. [BatteryMonitor](https://android.googlesource.com/platform/system/core/+/2055364f8331ae9d103c4b61a44edb19ebc6a094/healthd/BatteryMonitor.cpp) · [BatteryService](https://android.googlesource.com/platform/frameworks/base/+/d175b6c/services/core/java/com/android/server/BatteryService.java) · [SystemUI](https://android.googlesource.com/platform/frameworks/base/+/9da5f37f8fd18044364ff3d2791338f9709721fc/packages/SystemUI/src/com/android/systemui/statusbar/policy/BatteryControllerImpl.java)

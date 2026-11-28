# IFPMIC 입문 교재 및 실습 계획

## 독자와 구성

이 교재는 IFPMIC를 처음 접하는 신입사원을 위한 온보딩 자료다. 첫 교재의 도착점은 공개 데이터시트의 기능 블록도를 읽는 것이다. 독자는 블록 이름과 입출력을 식별하고 화살표를 따라가며 어디에서 전력이 공급되고, 무엇을 감지·제어하며, 어떤 결과를 내보내는지 이해한다.

전자공학 또는 컴퓨터공학 전공 수업에서 전압·전류·저항과 회로 기호를 접한 독자를 상정한다. 세부 공식을 바로 떠올리거나 전원 회로를 설계해 본 경험까지 전제하지 않는다. 회로 원리가 IP 동작을 이해하는 데 필요할 때는 해당 그림 옆에서 한두 문장으로 짚는다.

첫 그림에는 어댑터·커넥터·배터리·시스템과 네 IP의 위치를 표시한다. 이어 각 장을 IP 고유 개념부터 시작한다. Charger에서는 입력전류 상한과 배터리 충전전류 목표, FG에서는 측정 전류와 추정 잔량, MUIC에서는 액세서리 감지와 신호 경로 선택, PDIC에서는 Type-C 연결 감지와 전력 계약을 다룬다. Linux·Android에서 해당 상태를 관측하는 과정은 심화 절에 둔다. 첫 그림은 기능별 위치도다. MUIC와 PDIC는 각각 독립된 장과 그림으로 설명한다. 연결 감지처럼 겹치는 개념은 각 장에서 해당 IP가 맡는 역할만 한 문장으로 언급한다.

각 그림은 라벨과 설명을 함께 제공한다. 이전·다음 버튼과 방향키로 동작 단계를 오갈 수 있고, 필요한 장에서는 조건을 바꾸며 강조된 블록과 전력·신호 경로의 변화를 볼 수 있다. 본문만 차례로 읽어도 전체 동작을 따라갈 수 있도록 기본 상태에 설명을 표시한다.

## 핵심 IP 네 장의 구성

단말 내 IFPMIC 위치와 역할 소개 다음에는 Charger, FG, MUIC, PDIC 순으로 읽는다. 각 장은 해당 IP의 역할을 한 문장으로 소개한 뒤 기초 용어와 핀의 위치, 내부 동작, 상태 변화를 설명한다.

| 핵심 IP와 역할 | 기초 용어와 위치 | 동작을 설명하는 순서 | 장의 중심 그림 |
|---|---|---|---|
| **Charger · 배터리 충전 제어** | IC 입력 핀에서 본 입력전압과 입력전류, 배터리 단자전압과 배터리로 흐르는 충전전류 | 어댑터의 공급 능력 → 입력전류 상한 → 충전전류·충전전압 목표 → 정전류(CC)에서 정전압(CV)으로 이행. 시스템 소비 전력이 충전에 미치는 영향도 설명한다. | 입력·시스템·배터리 경로에 측정점을 표시하고 전압·전류를 조절하는 블록을 연결한다. |
| **FG (Fuel Gauge) · 배터리 잔량 추정** | 배터리 단자전압(V), 센스 저항 양단의 전압차, 충·방전 전류(A), 전하량(Ah), 잔량 비율(SOC, %) | 센스 저항으로 전류 측정 → 시간에 따른 전하량 변화 누적 → 잔여 용량과 완충 용량의 관계 → SOC 보고. 전압·온도·노화가 추정에 쓰이는 방식은 칩별로 설명한다. | 센스 저항의 위치와 전류 부호를 표시하고, 측정값이 잔량 추정 블록을 거쳐 SOC로 보고되는 경로를 그린다. |
| **MUIC (Micro USB Interface IC) · 연결 종류 감지와 신호 경로 선택** | Micro-USB의 전원선(VBUS), 데이터선(D+/D−), 액세서리 식별용 ID 핀, 내부 신호 스위치 | 연결 감지 → ID 핀의 전기적 특성 또는 BC1.2의 D+/D− 검출 결과로 종류 판정 → 해당 신호 경로 선택 → 분리 시 상태 해제. 감지 방식과 경로는 대상 칩 기준으로 표시한다. | 커넥터에서 감지 회로로 들어가는 선과 스위치를 거쳐 USB·UART 등으로 이어지는 선을 한 그림에 놓는다. |
| **PDIC (USB Power Delivery IC) · Type-C 연결 감지와 전력 협상** | 연결 방향을 감지하는 CC1·CC2, 전력을 공급하는 Source와 받는 Sink, 전력선 VBUS, 전력 계약 | Type-C 연결·방향 확인 → Source가 공급 조건 제시 → Sink가 조건 요청 → 수락 → 전원 준비 완료. 협상 결과가 Charger의 입력 조건으로 이어지는 지점을 설명한다. | CC 핀에서 감지·협상 블록으로 이어지는 신호 경로와 VBUS 전력 경로를 표시한다. |

## 네 장 이후에 추가할 주제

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

### 핵심 네 장의 그림 동작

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

## 교재 자료 수집처와 IP별 원문 지도

집필의 출발점은 ChatGPT IFPMIC 프로젝트에 등록된 **IFPMIC_project_sources.md v1.3**이다. 이 파일은 10절에 제조사·Linux·AOSP·USB-IF 원문, 11절에 S2MF301·NU2111A 보드 코드, 12절에 기능별 공식 문서, 13절에 IP별 하드웨어 설명을 모아 두었다. 회로와 파형을 그릴 때는 13.12절의 그림 번호 색인을 먼저 연다. 아래 링크는 GitHub에서 교재를 읽는 사람도 원문을 열 수 있도록 공개 주소로 정리했다.

### 기존에 수집한 자료

전체 개요는 S01 [Silicon Mitus Interface PMIC 제품군](https://www.siliconmitus.com/main/products/list.asp?seq=26)의 기능표에서 시작한다. 각 장에는 다음 원문을 우선 사용한다.

| 교재 장 | 공개 원문과 기존 소스 ID | 집필에 사용할 부분 |
|---|---|---|
| Charger | S33 [TI BQ25890/2](https://www.ti.com/lit/ds/symlink/bq25890.pdf) · S47 [TI SLUAAC9 · Understanding Power Module Operating Limits](https://www.ti.com/lit/pdf/sluaac9) | BQ25890의 기능 블록도에서 입력·SYS·배터리 위치를 잡고 IINLIM, ICHG, VREG로 상한·목표를 설명한다. SLUAAC9 §2 그림 2-1은 후속 파형 편의 벅 스위칭 설명에 사용한다. |
| Fuel Gauge | S53 [ADI/Maxim MAX17260 데이터시트](https://www.analog.com/media/en/technical-documentation/data-sheets/max17260.pdf) · S37 [TI SLUA450 · Impedance Track](https://www.ti.com/lit/an/slua450/slua450.pdf) | 센스 저항의 위치부터 전류 측정과 잔량 추정을 연결한다. ModelGauge와 Impedance Track의 설명에는 해당 제조사와 제품군을 표시한다. |
| MUIC·BC1.2 | S39 [TI TSU6721](https://www.ti.com/lit/ds/symlink/tsu6721.pdf) · S49 [TI SLVA665 · TSU6721 Accessory and Charger Detection Flow](https://www.ti.com/lit/an/slva665/slva665.pdf) | TSU6721의 ID 감지와 신호 스위치를 읽고 SLVA665 §2 그림 4에서 D+/D− 검출 순서를 가져온다. |
| PDIC · Type-C·USB PD | S42 [MAX77958 PD 컨트롤러](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77958.pdf) · S41 [TI TUSB320](https://www.ti.com/lit/ds/symlink/tusb320.pdf) · S50 [ST AN5164 · STEVAL-USBPD45C 전원 어댑터](https://www.st.com/resource/en/application_note/an5164-stevalusbpd45c-45-w-usb-typec-power-delivery-adapter-stmicroelectronics.pdf) | TUSB320은 CC 핀과 플러그 방향, 후속 파형 편에서 AN5164 그림 25는 실제 PD 메시지의 시간 순서를 설명하는 데 쓴다. |
| Power Path·OTG·USB 보조 LDO | S32 [Maxim MAX77860](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77860.pdf) · S48 [ADI/Maxim MAX77818 데이터시트](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77818.pdf) | MAX77860의 순방향 벅·역방향 부스트·SAFEOUT 회로와 MAX77818의 CHGIN/WCIN 경로를 읽어 전력 방향을 그린다. |
| 직접 충전·PPS | S56 [TI SLYT743 · The architecture of a switched-capacitor charger](https://www.ti.com/lit/an/slyt743/slyt743.pdf) · S51 [TI BQ25960 데이터시트](https://www.ti.com/lit/ds/symlink/bq25960.pdf) · S52 [TI TPS25751 데이터시트](https://www.ti.com/lit/ds/symlink/tps25751.pdf) | SLYT743 그림 2~3의 커패시터 접속, BQ25960 그림 8-1의 시스템 경로, TPS25751 그림 9-14~15의 PPS 전압과 메시지를 차례로 연결한다. |
| Power Meter·ADC·IRQ | S34 [ADI LTC4162-L](https://www.analog.com/media/en/technical-documentation/data-sheets/ltc4162-l.pdf) · V18 [채널 선택과 결과 변환](https://github.com/kevios12/android_kernel_samsung_a556b/blob/cb5524e4f3acf18c9bdc144a738cc4c98112ae82/drivers/battery/charger/s2mf301_charger/s2mf301_pmeter.c#L136-L215) · V19 [IVR·ICR 상태 마스크](https://github.com/kevios12/android_kernel_samsung_a556b/blob/cb5524e4f3acf18c9bdc144a738cc4c98112ae82/drivers/battery/charger/s2mf301_charger/s2mf301_charger.h#L180-L187) | LTC4162-L 계측 채널에서 측정 지점을 잡고, S2MF301 공개 코드로 채널 선택·값 변환과 인터럽트 처리 시점을 설명한다. |
| 보호 회로 | S46 [TI TPD6S300A](https://www.ti.com/lit/ds/symlink/tpd6s300a.pdf) · S58 [TI BQ297xx 단일 셀 팩 보호 IC 데이터시트](https://www.ti.com/lit/ds/symlink/bq2970.pdf) | 커넥터 CC/SBU 보호 위치와 배터리 팩의 차단 FET 위치를 각각 그린다. BQ297xx 그림 9-6에서 감지와 출력 전환 시점을 읽는다. |
| 플래시 LED | S54 [TI LM3644 데이터시트](https://www.ti.com/lit/ds/symlink/lm3644.pdf) | Flash/Torch 모드의 전류 파형과 점등 시간을 설명한다. |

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

### 원고를 생성할 때 AI에 전달할 지시문

> 전자·컴퓨터공학 전공 수업을 들었고 IFPMIC는 처음인 신입사원에게 지정된 IP를 한국어로 설명한다. 첫 문단에서 블록의 역할과 그 안에서 처음 만나는 개념을 연결한다. 전압·전류·저항은 익숙한 용어로 쓰고, 회로 관계식이 동작 해석에 필요할 때만 그 자리에서 짧게 풀어 쓴다. 입력은 장 이름, 설명할 동작, 해당 부품의 원문 ID·절·그림 번호다. 처음에는 단말에서 볼 수 있는 현상 한 문장과 전체 위치도를 제시한다. 이어서 동작을 이해하는 데 필요한 최소 회로로 확대한다. 장면마다 ‘직전 상태 → 바뀐 조건 → 회로의 반응 → 관찰되는 결과’를 자연스러운 문장으로 잇는다. 전문 용어와 약어는 그 개념이 처음 필요한 문장에 풀어 쓴다. 첫 교재는 여러 IFPMIC의 공개 자료를 대조해 확인한 공통 블록과 그 입출력을 중심으로 작성한다. MUIC와 PDIC는 각 장을 독립적으로 읽을 수 있게 하고 겹치는 기능만 짧게 짚는다. 파형과 타이밍 해석은 다음 단계 원고에서 다룬다.
>
> 출력은 도입 문단, 장면별 본문과 그림 명세, 마지막 전체 흐름 요약, 원문 근거 순서다. 그림 명세에는 고정할 요소, 새로 강조할 요소, 화살표의 의미, 핀 이름·단위, 기본 상태의 캡션을 적는다. 캡션은 무엇이 왜 바뀌는지 한 문장으로 설명한다. 독자는 정적인 본문과 그림만으로도 끝까지 읽을 수 있어야 한다. 블록이나 경로를 선택하는 조작은 선택 사항이다.
>
> 설명은 직접 서술하고 예제·문제·퀴즈는 제외한다. 제품 고유의 임계값·타이밍·감지 방식에는 근거를 붙인다. 원문이 없는 수치나 동작은 원고에서 보류하고 편집 메모에 남긴다. 개념도, 교육용 파형, 제조사 실측 그림에는 각각 성격을 표시한다.

### 네 장의 장면 전개

| 장 | 첫 장면에서 마지막 장면까지의 설명 |
|---|---|
| Charger | 단말이 켜진 채 배터리가 충전되는 모습을 전력 경로도로 보여 준다. 입력과 배터리의 측정점을 확대하고 SYS 분기를 덧붙인다. 마지막에는 각 제어 블록에 충전전류와 충전전압 목표를 표시한다. |
| FG | 화면의 잔량(%)에서 배터리 옆 센스 저항으로 확대한다. 양단 전압차에서 전류로, 일정 시간 동안의 전류에서 전하량 변화로 이어 간다. 마지막에는 직접 측정한 값과 모델이 추정한 SOC에 각각 라벨을 붙인다. |
| MUIC | 액세서리 연결에서 커넥터 핀으로 확대한다. 대상 칩의 감지 경로를 먼저 강조한 뒤 판정 결과에 따라 내부 스위치가 연결한 경로를 겹쳐 보여 준다. 감지 신호와 실제 데이터 경로에는 서로 다른 선 모양과 이름을 쓴다. |
| PDIC | 케이블 연결에서 CC 핀으로 확대한다. 연결 감지부와 협상 제어부의 역할을 각각 표시하고, VBUS를 통해 공급되는 전력과 계약 조건의 관계를 전체 그림에서 보여 준다. |

편집자는 각 장면의 캡션을 그림과 대조한다. 캡션에서 말한 변화가 정지 화면에서도 보이는지, 앞뒤 그림에서 같은 핀·단위·부호를 유지했는지, 마지막 관측값이 어느 회로 동작에서 나왔는지 원문까지 따라갈 수 있는지 확인한다.

## AI 학습자료 제작

각 장의 원고에 핵심 개념, 용어의 첫 정의, 회로 위치, 공통 원리, 칩별 동작 조건과 원문 근거를 기록한다. AI는 위 집필 지침과 이 원고를 바탕으로 쉬운 한국어 설명, 그림 옆 주석, 단계별 동작 대본과 음성 해설의 초안을 작성한다. Charger에는 전력 경로 그림, FG에는 측정·추정 블록도, MUIC에는 감지·신호 경로도, PDIC에는 CC 신호와 VBUS 전력 경로도처럼 해당 개념을 가장 잘 드러내는 형식을 사용한다.

편집자는 회로 연결과 화살표를 원문에 대조하고 그래프의 축·단위·부호·시점을 확인한다. 모의 파형에는 모델의 가정을, 실측 파형에는 부품과 측정 조건을 표시한다.

## 집필·배포 순서

1. 단말 내 IFPMIC 위치와 역할 소개 다음에 **Charger → FG → MUIC → PDIC** 순으로 핵심 네 장을 집필한다. 장마다 기초 용어, 동작 설명, 주석 그림, 원문 근거를 갖춰 첫 교재로 공개한다.
2. 다음 단계에서 같은 블록도에 관측 위치를 표시하고 Charger의 CC·CV 곡선, FG 전류와 누적 전하량 그래프, PD 메시지와 VBUS 파형을 읽는 방법을 다룬다.
3. 후속 주제는 Power Path·OTG, 직접 충전·PPS, Power Meter·ADC, IRQ·보호, 플래시 LED·USB 보조 LDO로 확장한다.
4. Linux·Android 심화 절에서 공개 드라이버의 sysfs 읽기 경로, 상태 통지와 단위 변환을 하드웨어 관측점과 연결한다.

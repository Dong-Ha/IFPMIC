# IFPMIC 입문 교재 및 실습 계획

## 독자와 구성

전압과 전류를 처음 접하는 독자를 기준으로 쓴다. IP는 칩 안에서 특정 기능을 담당하는 회로 블록이다. 각 장은 블록의 역할, 용어와 단위, 입력과 출력, 정상 동작, 조건에 따른 변화 순으로 읽는다. Linux·Android에서 하드웨어 상태를 관측하는 과정은 심화 절에 둔다.

첫 그림에는 어댑터, 케이블, 충전 회로, 배터리, 시스템 부하를 표시한다. 전압(V)은 두 지점 사이의 전위차이므로 그림에 측정점 한 쌍을 표시한다. 전류(A)는 단위 시간에 흐르는 전하량이므로 해당 경로에 화살표를 붙인다. 전력(W)은 에너지가 전달되는 빠르기로 소개한다. 이후 각 장에서도 같은 기호와 방향을 사용한다.

각 그림은 라벨과 설명을 함께 제공한다. 이전·다음 버튼과 방향키로 동작 단계를 오갈 수 있고, 필요한 장에서는 조건을 바꾸며 파형이나 전력 경로의 변화를 볼 수 있다. 본문만 차례로 읽어도 전체 동작을 따라갈 수 있도록 기본 상태에 설명을 표시한다.

## Charger 장의 구성

| 읽는 순서 | 설명과 시각자료 |
|---|---|
| 입력전압과 배터리 단자전압 | 충전 IC 입력 핀과 기준점 사이의 전압, 배터리 양 단자 사이의 전압을 같은 그림의 서로 다른 위치에 표시한다. |
| 입력전류와 충전전류 | 케이블에서 충전 회로로 들어오는 전류와 배터리로 들어가는 전류를 표시하고 시스템 부하로 이어지는 가지를 함께 보여 준다. |
| 공급 능력·상한·목표·현재값 | 어댑터의 공급 가능 전류는 어댑터 옆에, 입력전류 상한은 IC 입력 쪽에, 충전전류 목표와 실제값은 배터리 경로에 표시한다. |
| 충전전압 | 충전기가 유지하려는 목표 전압과 현재 배터리 단자전압을 같은 전압 그래프에 표시한다. |
| 정전류(CC)와 정전압(CV) | 같은 시간축에 전압·전류 곡선을 배치한다. 충전전류를 일정하게 조절하는 구간에서 목표 전압을 유지하며 전류가 줄어드는 구간으로 이어지는 과정을 설명한다. |
| 전력 분배 | 입력 전력에 한계가 있을 때 시스템 소비 전력이 늘면 배터리 충전에 쓸 수 있는 전력이 줄어드는 과정을 경로 그림으로 보여 준다. |

## IP별 개념과 동작

| 블록 | 기초 개념과 동작을 설명하는 순서 |
|---|---|
| Power Path | 전원과 부하 → 시스템 전원(SYS) → 경로 스위치. 케이블 연결 상태에 따라 어느 경로로 시스템에 전력이 공급되는지 표시한다. |
| OTG | 전력을 공급하는 쪽과 받는 쪽 → 부스트 회로 → USB 전원선(VBUS). 배터리에서 외부 기기로 이어지는 전력 방향을 보여 준다. |
| Fuel Gauge | 전류와 시간 → 누적 전하량(Ah) → 완충 용량 → 충전 상태(SOC). 전류 그래프의 면적과 누적 전하량을 같은 시간축에 놓고 전압과 온도가 잔량 추정에 쓰이는 이유를 설명한다. |
| MUIC | 전원선과 신호선 → 핀의 전기적 특성 감지 → 연결 종류 판정 → 내부 신호 경로 전환. D+/D− 감지는 해당 기능을 지원하는 칩의 자료에 연결한다. |
| USB Type-C | 플러그 방향 → 연결 확인용 CC1·CC2 핀 → 전력 역할. 커넥터 방향별로 연결되는 핀을 표시한다. |
| USB PD | 공급 가능한 전력 조건 → 기기의 요청 → 수락 → 전원 준비 완료. 메시지 순서와 VBUS 변화를 나란히 보여 준다. |
| 직접 충전 | 커패시터의 전하 저장 → 스위칭에 의한 전하 이동 → 변환비 → 조절 가능한 PD 전원(PPS)과의 연동. |
| Power Meter·ADC | 측정 지점 → 연속 파형 → 샘플링 → 디지털 값과 단위. 파형 위에 실제로 값을 읽는 시점을 표시한다. |
| IRQ·상태 전달 | 사건 발생 → 상태 기록 → 인터럽트 알림 → 프로세서의 상태 읽기. 사건 시각과 로그 시각을 한 시간축에 표시한다. |
| 보호 회로 | 감시 핀 → 허용 범위와 감지 시간 → 전류 제한 또는 경로 차단 → 복귀 조건. 입력·배터리·출력 보호의 위치를 구분한다. |
| 플래시 LED | LED 전류 → 점등 시간 → 타임아웃. 지속 점등과 플래시 펄스의 전류 파형을 보여 준다. |
| Haptic | 모터 단자 → 구동 파형 → 기계적 진동. 선형 진동자의 공진과 구동 주파수의 관계를 설명한다. |
| USB 보조 LDO | 입력전압과 목표 출력전압 → 피드백 → 필요한 입출력 전압차. 전압을 유지할 수 있는 범위를 나타낸다. |
| RGB LED | 색상별 채널 → 채널 전류 → 켜진 시간의 비율 → 밝기와 혼합색. |

블록 구성은 제품별로 표시한다. 공통 개념도에는 기능 사이의 관계를, 실제 부품 그림에는 데이터시트의 회로 위치와 출처를 붙인다. IRQ는 여러 IP가 공유하는 관측 주제로 편성한다.

## 참고 프로젝트에서 가져올 설계

| 참고 사례 | 공개된 구성 | 적용할 부분 |
|---|---|---|
| Euiyun 웹 교과서·SemiBooks | 시리즈는 HTML·JavaScript·Workers, SemiBooks는 반도체 분야별 교과서 | IP마다 원문·동작 설명·실험을 한 장으로 묶는다. |
| 물리 실험실 | TypeScript·Matter.js·Vite | 조건에 따른 변화를 단위가 표시된 그래프로 보여 준다. 전력 모델은 전력 수지와 상태 전이만 직접 기술한다. |
| Korea Privacy Dev Guide | Astro·Starlight | 용어 검색과 목차를 갖춘 기술 문서 구조를 활용한다. |

참고 목록은 [Euiyun Lab 프로젝트](https://euiyun.com/projects/)에서 확인할 수 있다.

## 권장 기술 스택

| 역할 | 선택 | 이유 |
|---|---|---|
| 교재·탐색 | Astro + Starlight, Markdown | 기존 표·출처·코드 탐색 경로를 옮기고 한국어 목차와 검색을 제공한다. |
| 실습이 있는 장 | MDX + TypeScript | 같은 페이지에 조작부를 넣고 계산 모델과 화면 표시를 분리한다. 첫 실험은 입력 두 개와 결과 그래프만으로 구성한다. |
| 도식 | Mermaid, SVG | probe·IRQ 순서는 빌드 시 렌더링한 Mermaid, 전력 경로와 전류 그래프는 같은 모델 값으로 갱신하는 SVG로 표현한다. |
| 실습 검증 | Vitest, 후속 Linux C·KUnit | 브라우저 계산의 단위·경계값을 검증하고, 심화 과정에서는 드라이버 변환 함수와 오류 경로를 독립적으로 실행한다. |
| 배포 후보 | GitHub Actions + GitHub Pages | 저장소의 문서와 모델을 함께 검토하고 정적 사이트로 배포한다. |

HTML + JavaScript는 단일 실험에 간결하지만 장 수가 늘면 목차·검색·출처 관리를 직접 구성해야 한다. SvelteKit은 실험 화면 간 상태 공유가 커질 때 검토한다. 첫 버전의 사용자 입력과 계산은 브라우저에서 끝나므로 서버·DB 운영 비용이 발생하지 않는 구성을 선택한다.

공식 문서: [Starlight](https://starlight.astro.build/) · [Astro의 GitHub Pages 배포](https://docs.astro.build/en/guides/deploy/github/).

## 콘텐츠 통합 방식

기존 IFPMIC 프로젝트 소스 v1.3을 이관 기준으로 삼는다. 원문 색인은 한 곳에서 관리하고 각 장은 기존 근거 ID를 참조한다. S는 공식 원문, V는 공개 벤더 트리 사례, U는 기존 참고 노트다. 각 항목에 부품·문서판 또는 커밋·절·그림 번호를 기록한다. 교육용 가정과 합성 로그는 따로 표시한다.

추가 시각 참고 후보는 [공유된 Claude Artifact](https://claude.ai/artifact/Cy2d8Vn63CnzCtonA1LSah)다. 실행 화면은 확인하지 못했다. 위 단계별 그림과 조작 방식은 이 교재의 설계안이다.

## 교재 자료 수집처와 IP별 원문 지도

집필의 출발점은 ChatGPT IFPMIC 프로젝트에 등록된 **IFPMIC_project_sources.md v1.3**이다. 이 파일은 10절에 제조사·Linux·AOSP·USB-IF 원문, 11절에 S2MF301·NU2111A 보드 코드, 12절에 기능별 공식 문서, 13절에 IP별 하드웨어 설명을 모아 두었다. 회로와 파형을 그릴 때는 13.12절의 그림 번호 색인을 먼저 연다. 아래 링크는 GitHub에서 교재를 읽는 사람도 원문을 열 수 있도록 공개 주소로 정리했다.

### 기존에 수집한 자료

전체 개요는 S01 [Silicon Mitus Interface PMIC 제품군](https://www.siliconmitus.com/main/products/list.asp?seq=26)의 기능표에서 시작한다. 각 장에는 다음 원문을 우선 사용한다.

| 교재 장 | 공개 원문과 기존 소스 ID | 집필에 사용할 부분 |
|---|---|---|
| Charger | S33 [TI BQ25890/2](https://www.ti.com/lit/ds/symlink/bq25890.pdf) · S47 [TI SLUAAC9 · Understanding Power Module Operating Limits](https://www.ti.com/lit/pdf/sluaac9) | BQ25890의 기능 블록도에서 입력·SYS·배터리 위치를 잡고 IINLIM, ICHG, VREG로 상한·목표를 설명한다. SLUAAC9 §2 그림 2-1은 벅 스위칭 파형에 사용한다. |
| Power Path·OTG·USB 보조 LDO | S32 [Maxim MAX77860](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77860.pdf) · S48 [ADI/Maxim MAX77818 데이터시트](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77818.pdf) | MAX77860의 순방향 벅·역방향 부스트·SAFEOUT 회로와 MAX77818의 CHGIN/WCIN 경로를 읽어 전력 방향을 그린다. |
| Fuel Gauge | S53 [ADI/Maxim MAX17260 데이터시트](https://www.analog.com/media/en/technical-documentation/data-sheets/max17260.pdf) · S37 [TI SLUA450 · Impedance Track](https://www.ti.com/lit/an/slua450/slua450.pdf) | 센스 저항의 위치부터 전류 측정과 잔량 추정을 연결한다. ModelGauge와 Impedance Track의 설명에는 해당 제조사와 제품군을 표시한다. |
| MUIC·BC1.2 | S39 [TI TSU6721](https://www.ti.com/lit/ds/symlink/tsu6721.pdf) · S49 [TI SLVA665 · TSU6721 Accessory and Charger Detection Flow](https://www.ti.com/lit/an/slva665/slva665.pdf) | TSU6721의 ID 감지와 신호 스위치를 읽고 SLVA665 §2 그림 4에서 D+/D− 검출 순서를 가져온다. |
| Type-C·USB PD | S41 [TI TUSB320](https://www.ti.com/lit/ds/symlink/tusb320.pdf) · S50 [ST AN5164 · STEVAL-USBPD45C 전원 어댑터](https://www.st.com/resource/en/application_note/an5164-stevalusbpd45c-45-w-usb-typec-power-delivery-adapter-stmicroelectronics.pdf) | TUSB320은 CC 핀과 플러그 방향, AN5164 그림 25는 실제 PD 메시지의 시간 순서를 설명하는 데 쓴다. |
| 직접 충전·PPS | S56 [TI SLYT743 · The architecture of a switched-capacitor charger](https://www.ti.com/lit/an/slyt743/slyt743.pdf) · S51 [TI BQ25960 데이터시트](https://www.ti.com/lit/ds/symlink/bq25960.pdf) · S52 [TI TPS25751 데이터시트](https://www.ti.com/lit/ds/symlink/tps25751.pdf) | SLYT743 그림 2~3의 커패시터 접속, BQ25960 그림 8-1의 시스템 경로, TPS25751 그림 9-14~15의 PPS 전압과 메시지를 차례로 연결한다. |
| Power Meter·ADC·IRQ | S34 [ADI LTC4162-L](https://www.analog.com/media/en/technical-documentation/data-sheets/ltc4162-l.pdf) · V18 [채널 선택과 결과 변환](https://github.com/kevios12/android_kernel_samsung_a556b/blob/cb5524e4f3acf18c9bdc144a738cc4c98112ae82/drivers/battery/charger/s2mf301_charger/s2mf301_pmeter.c#L136-L215) · V19 [IVR·ICR 상태 마스크](https://github.com/kevios12/android_kernel_samsung_a556b/blob/cb5524e4f3acf18c9bdc144a738cc4c98112ae82/drivers/battery/charger/s2mf301_charger/s2mf301_charger.h#L180-L187) | LTC4162-L 계측 채널에서 측정 지점을 잡고, S2MF301 공개 코드로 채널 선택·값 변환과 인터럽트 처리 시점을 설명한다. |
| 보호 회로 | S46 [TI TPD6S300A](https://www.ti.com/lit/ds/symlink/tpd6s300a.pdf) · S58 [TI BQ297xx 단일 셀 팩 보호 IC 데이터시트](https://www.ti.com/lit/ds/symlink/bq2970.pdf) | 커넥터 CC/SBU 보호 위치와 배터리 팩의 차단 FET 위치를 각각 그린다. BQ297xx 그림 9-6에서 감지와 출력 전환 시점을 읽는다. |
| 플래시 LED·Haptic·RGB LED | S54 [TI LM3644 데이터시트](https://www.ti.com/lit/ds/symlink/lm3644.pdf) · S55 [TI DRV2605L 데이터시트](https://www.ti.com/lit/ds/symlink/drv2605l.pdf) · S59 [TI LP5562 LED 드라이버 데이터시트](https://www.ti.com/lit/ds/symlink/lp5562.pdf) | LM3644의 Flash/Torch 파형, DRV2605L의 선형 진동자 피드백, LP5562의 채널 전류와 PWM을 각 장의 근거로 쓴다. |

심화 절에서는 S04 [Linux v6.12 power_supply class](https://docs.kernel.org/6.12/power/power_supply_class.html)로 속성과 단위를 확인하고, S20 [AOSP Health](https://source.android.com/docs/core/perf/health)로 Android 관측 경로를 연결한다. 직접 충전의 보드 배치는 S30 [NU2111A V1.0, 1쪽 그림 1](https://www.nuvoltatech.com.cn/uploads/92567801_1755850958.pdf)을 참고한다.

### 추가 수집 경로와 순서

1. **입문 용어.** [OpenStax 전위차 §19.1](https://openstax.org/books/college-physics-2e/pages/19-1-electric-potential-energy-potential-difference)과 [전류 §20.1](https://openstax.org/books/college-physics-2e/pages/20-1-current)에서 정의와 단위를 확인한다. 본문에는 한국어 정의와 IFPMIC 그림의 측정 위치를 함께 싣는다.
2. **첫 Charger 장.** [TI BQ25890 제품 문서](https://www.ti.com/product/BQ25890)에서 최신 데이터시트의 개정판을 확인하고 [BQ25890EVM-664 평가 보드](https://www.ti.com/tool/BQ25890EVM-664)에서 사용자 가이드와 회로도를 수집한다. 칩의 기능 블록도와 보드의 측정 단자를 대응시키는 데 쓴다.
3. **FG와 인터페이스.** [ADI MAX17260 자료실](https://www.analog.com/en/products/max17260.html)에서 센스 회로·기술 문서를, [USB-IF Document Library](https://www.usb.org/documents)에서 Battery Charging, Type-C, USB Power Delivery 규격을 찾는다. 규격의 전류·타이밍을 인용할 때는 해당 판의 절과 표까지 확인한다.
4. **제품별 공백.** S2MU106 상세 전기 사양과 errata는 기존 색인에서 미확보다. S2MF301 공개 트리도 특정 보드의 구현 근거로 사용한다. 제품별 임계값과 복귀 조건은 해당 부품·리비전의 제조사 문서를 확보한 뒤 반영한다.

새 자료는 문서명·제조사·부품·개정판·공개 URL·사용할 절이나 그림·연결할 교재 장을 함께 기록한다. 파형에는 데이터시트 실측, 평가 보드 측정, 교육용 모델 중 출처를 표시한다. Euiyun Lab과 Claude Artifact는 시각적 표현을 검토하는 별도 참고 항목으로 둔다.

## AI 학습자료 제작

각 장의 원고에 핵심 개념, 용어의 첫 정의, 회로 위치, 공통 원리, 칩별 동작 조건과 원문 근거를 기록한다. AI는 이 원고를 바탕으로 쉬운 한국어 설명, 그림 옆 주석, 단계별 동작 대본과 음성 해설의 초안을 작성한다. Charger에는 전력 경로 그림, FG에는 전류와 전하량 그래프, PD에는 협상 타임라인처럼 해당 개념을 가장 잘 드러내는 형식을 사용한다.

편집자는 회로 연결과 화살표를 원문에 대조하고 그래프의 축·단위·부호·시점을 확인한다. 모의 파형에는 모델의 가정을, 실측 파형에는 부품과 측정 조건을 표시한다.

## 집필·배포 순서

1. 공통 입문과 Charger 장을 작성한다. 첫 제작물은 전압 측정점과 전류 경로가 표시된 그림, 그림을 따라 읽는 짧은 본문이다.
2. Power Path·OTG와 FG 장을 추가해 전력의 공급 방향과 배터리 잔량의 변화를 연결한다.
3. MUIC·Type-C·PD·직접 충전, 측정·IRQ·보호, 선택 출력 IP 순으로 확장한다. 공개 전에는 개념의 도입 순서, 그림의 라벨, 칩별 근거를 확인한다.
4. Linux·Android 심화 절에서 공개 드라이버의 sysfs 읽기 경로, 상태 통지와 단위 변환을 하드웨어 관측점과 연결한다.

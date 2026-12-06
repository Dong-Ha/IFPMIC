---
title: PPS를 쓸 수 있는데 왜 메인 충전기로 돌아갈까?
description: a56x에서 배터리 상태와 FG 값이 S2MF301·NU2111A 충전 경로 선택에 어떻게 쓰이는지 읽는다.
---

PPS를 지원하는 어댑터를 계속 꽂아 두어도 단말은 직접 충전을 끝내고 메인 충전 경로를 선택할 수 있다. PPS(Programmable Power Supply)는 어댑터에 조절 가능한 전압과 전류를 요청하는 방식이다. 단말에서 어느 충전 IC를 사용할지는 배터리 상태와 충전 정책을 함께 확인해 정한다. 두 변환단의 역할은 [핸드북 · 직접 충전과 PPS](/IFPMIC/system/direct-charge-pps/)에서 볼 수 있다.

## 보드 파일에서 두 충전기를 찾는다

SM-A556B 배포본의 `exynos/device/mx/mx8855/`에서 a56x EUR open r02의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`를 연다. 배터리 노드는 `sec-direct-charger`를 충전 장치로 지정한다(4812행). 그 이름의 노드는 메인 충전과 직접 충전에 각각 `s2mf301-charger`, `nu2111a-charger`를 지정한다(4770–4776행).

이후 줄 번호는 `drivers/battery/common/sec_direct_charger.c`를 기준으로 한다. `sec_direct_chg_set_charge()`는 요청받은 모드를 보관하고, 경로를 판단한 뒤 그 경로를 적용하는 함수를 호출한다(650–668행).

## 어떤 조건에서 메인 충전 경로를 고르는가

`sec_direct_chg_check_charging_source()`는 메인 충전(`SWITCHING`)을 기본값으로 둔다(364–370행). 직접 충전 쪽 장치를 찾을 수 있는지와 충전 모드, 온도·이벤트를 먼저 확인한다. 그 조건들을 통과하면 아래의 배터리 정보와 어댑터 분류를 검사한다.

| 코드에서 읽는 값 | 메인 충전 경로를 선택하는 조건 |
|---|---|
| 케이블 분류와 어댑터 능력 | 충전기와 배터리 쪽의 케이블 분류가 APDO 계열 조건을 충족해야 한다(453–460행). PPS의 공급 조건은 확장 전력 데이터 객체(APDO, Augmented Power Data Object)에 담긴다. 코드에서는 `DIRECT_HAS_APDO`도 별도로 확인한다(473–499행). 이 장은 PPS 유선 연결을 기준으로 한다. |
| 배터리 상태 | `FULL`, `NOT_CHARGING`, `DISCHARGING` 상태에서는 메인 충전을 선택한다(462–471행). 실제로 전류를 공급할지는 뒤에서 적용하는 충전 모드에 달려 있다. |
| 배터리 잔량 | `battery` 전원 장치의 `CAPACITY`를 읽어 `charger->capacity`에 담는다(387–391행). 직접 충전이 완료됐거나 잔량이 `dchg_end_soc` **이상**이면 메인 충전을 선택한다(490–499행). |
| 배터리 평균 전압 | `vbat_min_src`가 `LOW_VBAT_OFF`가 아닐 때 평균 전압을 읽는다. `VOLTAGE_AVG`를 µV에서 mV로 환산한 값이 `dchg_min_vbat` **미만**이면 메인 충전을 선택한다. 기준을 통과하면 `vbat_min_src`를 `LOW_VBAT_OFF`로 바꾼다(502–513행). |

일반 빌드에서 배터리 드라이버는 FG에서 읽어 저장한 평균 전압을 µV로 변환해 제공한다. 잔량 조회도 배터리 드라이버의 보고 경로를 거친다(`sec_battery.c` 4102–4104행, 7428–7439행, 7460–7473행). `dchg_end_soc`와 `dchg_min_vbat`의 출처를 확인할 때는 보드 속성을 읽는 1265행과 1276행에서 시작한다. [코드북 · FG 잔량 읽기](/IFPMIC/codebook/fuel-gauge/)

## 선택을 기록한 뒤 실제 요청을 보낸다

판단 중 `S/C was selected!` 뒤에 붙는 `battery->status`나 `low vbat`는 어느 조건에서 메인 충전을 골랐는지 알려 준다. `CHG_SRC`에는 이전 경로와 선택 후보가 다를 때만 `DIRECT` 또는 `SWITCHING`을 남긴다(520–529행). 앞에서 판단을 끝내면 `VOLT_AVG`나 `HAS_APDO`가 조회 전의 초기값 0인 채 기록될 수 있다. 0이 찍혔다면 해당 값을 읽기 전에 분기를 빠져나갔는지 확인한다.

`CHG_SRC`를 남긴 뒤에는 패스스루 정책의 확인을 거쳐 선택값을 반환한다. 메인 충전을 적용하는 분기는 **NU2111A 충전 중지 요청 → 고정 9 V 요청 → S2MF301에 충전 모드 전달** 순서로 진행된다(622–644행). 로그를 분석할 때는 이 요청 시점과 PD 계약·배터리 전류가 실제로 바뀐 시점을 시간순으로 놓는다. [코드북 · 고정 PDO와 두 전류](/IFPMIC/codebook/pd-charge-policy/)

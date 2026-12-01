---
title: 어댑터를 연결하면 두 전류는 누가 결정할까?
description: a56x 보드의 9 V 어댑터 설정을 읽고, 입력전류 상한과 충전전류 목표를 각각 어느 함수가 전달하는지 확인한다.
---

배터리 드라이버가 유선 어댑터를 `SEC_BATTERY_CABLE_9V_TA`로 분류했다. 메인 충전기에 몇 mA를 요청할까? 보드 설정에는 이 어댑터의 **입력전류 상한**(ICL)과 **배터리 충전전류 목표**(FCC)가 따로 적혀 있다. 케이블 종류가 두 값을 제안하면 배터리 드라이버가 온도 등 다른 제한 조건을 함께 고려해 각각의 요청값을 정한다.

## 보드에서 두 후보값을 찾는다

제품 디렉터리의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` **5176–5181행**에서 `current_group_4`를 찾는다. 9 V 어댑터가 이 그룹에 속한다. 같은 파일 **5511–5517행**은 이 그룹의 충전전류를 다시 지정한다. 공통 표의 2350 mA는 보드별 값인 `MAX_FCC`(5345행의 3150 mA)로 바뀐다. 입력전류 상한은 1650 mA다. 아래는 두 설정을 반영한 케이블 후보값이다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

| 어느 경로인가 | 보드 속성과 값 | 케이블 종류별 표의 멤버 | 결과를 받는 콜백 |
|---|---|---|---|
| VBUS 입력 | `input_current` **1650 mA** | `input_current_limit` | `set_input_current()` |
| BAT 충전 | `charging_current` **3150 mA** | `fast_charging_current` | `set_charging_current()` |

`drivers/battery/common/sec_battery_dt.c` **617–628행**은 같은 그룹에 속한 케이블 번호마다 이 두 값을 저장한다. 이제 같은 디렉터리의 `sec_battery.c`에서 `sec_bat_cable_work()`를 찾는다. **6346–6349행**은 현재 케이블 번호로 표를 읽어 충전전류를 `fcc_vote`에, 입력전류를 `input_vote`에 제출한다. 두 호출 모두 제안자의 이름은 `VOTER_CABLE`이다.

## 제안한 값이 어떻게 설정 요청이 되는가

코드에서 `vote`는 여러 조건이 제시한 값 중 적용할 값을 고르는 절차다. `sec_battery.c` **10365–10368행**에서 FCC와 ICL을 각각 `SEC_VOTE_MIN`으로 초기화하고 표의 콜백을 등록한다. 같은 우선순위의 제한이 여러 개 활성화되면 작은 값이 우선한다. 입력 쪽에서는 1650 mA를 **다른 입력전류 제한**과 비교한다. 배터리 쪽에서는 3150 mA를 **다른 충전전류 제한**과 비교한다.

입력전류 상한은 **741–752행**의 `set_input_current()`가, 유선 충전전류 목표는 **698–709행**의 `set_charging_current()`가 지정된 충전기에 전달한다. 메인 충전기는 두 요청을 각각 CHG_CTRL2와 CHG_CTRL12에 기록한다. [Charger 기본 장 · 요청값을 레지스터에 쓰는 과정](/IFPMIC/codebook/charger/)

같은 어댑터로 충전하던 중 입력전압이 떨어지면 칩 드라이버가 입력전류 상한을 다시 낮출 수 있다. [이어서 읽기 · IVR 이후의 입력전류 상한](/IFPMIC/codebook/charger-ivr/)

**IP를 연결해서 읽기** · [Charger와 FG · 충전 목표와 측정 전류](/IFPMIC/codebook/charger-fg-current/)

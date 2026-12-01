---
title: 어댑터를 연결하면 두 전류는 누가 결정할까?
description: a56x 보드의 9V 유선 어댑터 항목에서 출발해 입력전류 상한과 충전전류 목표가 각 설정 함수에 도달하는 과정을 읽는다.
---

배터리 드라이버가 연결 종류를 `SEC_BATTERY_CABLE_9V_TA`로 정한 순간부터 시작한다. 충전기에 몇 mA를 요청할까? 보드는 이 연결에 두 숫자를 제시한다. 하나는 어댑터에서 끌어올 입력전류 상한(ICL), 다른 하나는 배터리 쪽 고속 충전전류 목표(FCC)다. 배터리 드라이버는 다른 제한도 함께 고려해 두 요청을 각각 결정한다.

## 보드에서 두 후보값을 찾는다

[FG 장에서 연 배포본](/IFPMIC/codebook/fuel-gauge/#소스-열기)의 제품 디렉터리에서 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` **5176–5181행**을 편다. `current_group_4` 안의 케이블 목록에 9V TA가 있다. 아래 숫자는 이 보드에 적힌 **정책 후보값**이다.

| 어느 경로인가 | 보드 속성과 값 | 케이블 종류별 표의 멤버 | 결과를 받는 콜백 |
|---|---|---|---|
| VBUS 입력 | `input_current` **1650 mA** | `input_current_limit` | `set_input_current()` |
| BAT 충전 | `charging_current` **2350 mA** | `fast_charging_current` | `set_charging_current()` |

`drivers/battery/common/sec_battery_dt.c` **617–628행**은 같은 그룹에 속한 케이블 번호마다 이 두 값을 저장한다. 이제 같은 디렉터리의 `sec_battery.c`에서 `sec_bat_cable_work()`를 찾는다. **6346–6349행**은 현재 케이블 번호로 표를 읽어 충전전류를 `fcc_vote`에, 입력전류를 `input_vote`에 제출한다. 두 호출 모두 제안자의 이름은 `VOTER_CABLE`이다.

## 제안한 값이 어떻게 설정 요청이 되는가

여기서 *vote*는 케이블이나 온도 제한처럼 여러 조건이 전류 후보를 제출하는 장치다. `sec_battery.c` **10365–10368행**에서 FCC와 ICL을 각각 `SEC_VOTE_MIN`으로 초기화하고 표의 두 콜백을 연결한다. 한 투표 안에서 같은 우선순위의 활성 제한이 여럿이면 작은 값이 우선한다. ICL의 1650과 FCC의 2350은 서로 다른 투표에 들어가므로 둘 사이에서 최솟값을 고르는 과정은 없다.

선택된 결과가 설정 콜백으로 전달되면 **741–752행**은 입력전류를, **698–709행**의 유선 분기는 충전전류를 지정된 충전기에 보낸다. 기존 [Charger 기본 장](/IFPMIC/codebook/charger/)에서 이 요청을 이어가면 메인 충전기의 CHG_CTRL2와 CHG_CTRL12에 도달한다. 실제 단말의 어느 순간에 얼마가 흘렀는지는 입력 쪽과 배터리 쪽 측정값에서 각각 확인한다.

같은 어댑터로 계속 충전하는 동안 입력전압이 처지면, 칩 드라이버가 입력 상한을 다시 조정할 수 있다. [이어서 읽기 · IVR 이후의 입력전류](/IFPMIC/codebook/charger-ivr/)

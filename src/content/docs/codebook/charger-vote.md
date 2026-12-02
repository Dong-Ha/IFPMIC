---
title: 어댑터를 연결하면 두 전류는 누가 결정할까?
description: a56x 보드의 9 V 어댑터 설정을 읽고, 입력전류 상한과 충전전류 목표가 각각 어떤 제한을 거쳐 충전기에 전달되는지 확인한다.
---

배터리 드라이버가 유선 어댑터를 `SEC_BATTERY_CABLE_9V_TA`로 분류했다. 이때 드라이버는 두 값을 따로 정한다. **입력전류 상한**(ICL)은 어댑터에서 끌어올 전류의 한도이고, **충전전류 목표**(FCC)는 배터리에 흘려보내려는 전류다. 케이블 종류별 설정은 두 값을 결정할 때 각각 고려하는 후보 중 하나다.

## 보드에서 두 후보값을 찾는다

`exynos/device/mx/mx8855/` 아래의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`를 연다. **5176–5181행**의 `current_group_4`에서 9 V 어댑터의 `input_current`는 1,650 mA, `charging_current`는 2,350 mA다. 이어 **5511–5517행**을 보면 r02 보드가 같은 그룹의 `charging_current`를 다시 지정한다. 여기에 쓰인 `MAX_FCC`는 **5345행**에서 3,150 mA로 정의한다. 두 곳을 모두 읽으면 다음 값이 남는다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

| 전류 경로 | r02 보드의 케이블 후보 | 케이블 설정을 저장하는 멤버 | 결정된 값을 전달하는 콜백 |
|---|---|---|---|
| VBUS 입력 | `input_current` 1,650 mA | `input_current_limit` | `set_input_current()` |
| 배터리 충전 | `charging_current` 3,150 mA | `fast_charging_current` | `set_charging_current()` |

`drivers/battery/common/sec_battery_dt.c` **617–628행**은 그룹에 속한 각 케이블 번호에 두 값을 저장한다. 같은 디렉터리의 `sec_battery.c`에서 `sec_bat_cable_work()`를 찾으면 이 표를 사용하는 곳이 나온다. **6346–6349행**에서 현재 케이블 번호로 표를 읽고, 충전전류는 `fcc_vote`에, 입력전류는 `input_vote`에 올린다. 두 호출 모두 케이블에서 온 후보라는 뜻으로 `VOTER_CABLE`을 사용한다.

## 제안한 값이 어떻게 설정 요청이 되는가

`vote`는 케이블 종류나 온도처럼 여러 조건이 제안한 값에서 적용할 값을 고르는 절차다. `sec_battery.c` **10365–10368행**은 ICL과 FCC에 각각 `SEC_VOTE_MIN`을 지정하고 위 표의 콜백을 등록한다. 같은 우선순위에서 여러 제한이 활성화되면 더 작은 값이 선택된다. 이때 **1,650 mA는 다른 입력전류 제한과**, **3,150 mA는 다른 충전전류 제한과** 비교한다.

입력 쪽에서 결정된 상한은 `set_input_current()`가 전달한다(**741–752행**). 배터리 쪽에서 결정된 목표는 `set_charging_current()`의 유선 충전 분기가 전달한다(**698–709행**). 일반 메인 충전 경로에서 S2MF301 드라이버는 각 요청을 레지스터 필드값으로 변환한다. 입력전류 상한은 CHG_CTRL2에, 충전전류 목표는 CHG_CTRL12에 쓴다. [Charger 기본 장 · 요청값을 레지스터에 쓰는 과정](/IFPMIC/codebook/charger/)

충전 중 입력전압이 떨어지면 칩 드라이버가 입력전류 상한을 다시 낮출 수 있다. 그때 입력 쪽에서 바뀐 값과 배터리 쪽에서 측정한 전류는 서로 다른 경로에서 확인한다. [IVR 이후의 입력전류 상한](/IFPMIC/codebook/charger-ivr/) · [FG에서 배터리 전류 읽기](/IFPMIC/codebook/charger-fg-current/)

[실험실에서 시스템 부하를 바꾸고 입력전류와 충전전류 비교하기](/IFPMIC/lab/charger-power-path/)

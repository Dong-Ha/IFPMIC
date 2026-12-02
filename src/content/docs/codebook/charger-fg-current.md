---
title: 보드 설정에 2,350 mA가 보이는데, current_now는 무엇을 보여 줄까?
description: a56x의 9 V 어댑터 설정과 배터리 전류 측정값을 구분하고, 모니터 로그와 sysfs에서 단위와 조회 시각을 확인한다.
---

a56x 보드 파일에서 9 V 어댑터를 찾으면 충전전류 항목에 `2350`이 보인다. 단말에서 `cat /sys/class/power_supply/battery/current_now`를 실행하면 어떤 숫자가 나올까? 보드 파일은 배터리 드라이버가 **충전기에 요청할 목표**를 정할 때 쓰고, `current_now`는 연료 게이지(FG)가 **배터리에 실제로 흐르는 전류**를 측정한 결과를 읽을 때 쓴다.

![메인 충전기 드라이버는 CHG_CTRL12에 충전 목표를 쓴다. FG는 배터리 경로의 전류를 측정한다. 모니터는 mA로, sysfs는 µA로 측정값을 요청한다.](/IFPMIC/figures/charger-fg-current.svg)

## 보드 파일에서 같은 그룹을 두 번 찾는다

제품 디렉터리 `exynos/device/mx/mx8855/`에서 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`를 연다. **5176–5181행**의 `current_group_4`에는 9 V 어댑터(`SEC_BATTERY_CABLE_9V_TA`)의 입력전류 상한이 1,650 mA, 충전전류 목표가 2,350 mA로 적혀 있다. **5511–5517행**에서 같은 그룹을 다시 열어 `charging_current`만 `MAX_FCC`로 바꾼다. `MAX_FCC`의 정의는 **5345행**에 있다.

따라서 r02 보드에서 이 어댑터가 제안하는 **충전전류 목표는 3,150 mA**다. 배터리 드라이버는 온도 등 다른 제한을 함께 고려해 목표를 정하고, 메인 충전기 드라이버는 이를 CHG_CTRL12의 설정값으로 변환해 쓴다. 충전 중에는 어댑터가 시스템에도 전력을 공급한다. 같은 목표를 설정해도 시스템 부하와 충전 단계에 따라 배터리에 흐르는 전류는 달라질 수 있다. [두 전류를 결정하는 과정](/IFPMIC/codebook/charger-vote/) · [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

## 같은 FG를 누가 언제 읽었는가?

`drivers/battery/common/sec_battery.c`에서 `POWER_SUPPLY_PROP_CURRENT_NOW`를 찾는다. 배터리 모니터와 sysfs는 같은 FG 속성을 서로 다른 시점과 단위로 요청한다.

| 누가 읽는가 | FG에 요청하는 단위 | 결과를 사용하는 곳 |
|---|---|---|
| 배터리 모니터가 상태를 갱신할 때 | `sec_bat_get_battery_current_info()`가 `SEC_BATTERY_CURRENT_MA`를 지정한다(4135–4142행). | 모니터가 mA 값을 `battery->current_now`에 저장한다. |
| 사용자가 sysfs의 `battery/current_now`를 읽을 때 | `sec_bat_get_property()`가 `SEC_BATTERY_CURRENT_UA`를 지정한다(7440–7445행). | 배터리 드라이버가 이번 조회의 µA 값을 `val->intval`로 반환한다. |

일반적인 `battery/capacity` 조회는 배터리 드라이버가 저장해 둔 잔량을 반환한다. 이 보드에서 `battery/current_now`를 읽으면 FG 드라이버가 전류 레지스터를 다시 읽는다. 이때 얻는 값은 레지스터에 들어 있는 최근 측정 결과다. 두 번 읽는 사이에 칩이 측정 결과를 갱신했는지는 조회 시각만으로 판단할 수 없다. [잔량의 갱신과 조회](/IFPMIC/codebook/fuel-gauge/)

## 부호는 FG에서, 단위는 요청 분기에서 확인한다

`drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c`의 `s2mf301_get_current()`는 RCUR_CC의 두 바이트를 합친다(**1325–1348행**). 최상위 비트가 1이면 충전 방향으로 해석해 2의 보수로 전류의 크기를 구한다. 방전 방향이면 음의 부호를 적용한다. 함수가 로그에 남기고 반환하는 단위는 mA다. **1849–1853행**에서 µA를 요청한 경우에만 그 결과에 1,000을 곱한다.

예를 들어 sysfs 조회가 성공했고 그때 FG 드라이버가 계산한 값이 **−200 mA**라면, `cat`에는 `-200000`이 표시된다. 단위는 µA이고 음수는 방전 방향을 뜻한다. 앞서 남은 모니터 로그와 비교할 때는 먼저 단위를 맞추고, 각각 언제 읽은 값인지 확인한다.

배터리 모니터는 이렇게 얻은 전류를 평균 전류와 함께 완충 검사에도 사용한다. [이어서 읽기 · 완충 판정과 Full 표시](/IFPMIC/codebook/full-charge/)

[실험실에서 시스템 부하를 바꾸고 입력전류와 충전전류 비교하기](/IFPMIC/lab/charger-power-path/)

---
title: 보드 설정에 2,350 mA가 보이는데, current_now는 무엇을 보여 줄까?
description: 9 V 어댑터의 충전전류 후보에서 출발해 배터리 모니터와 sysfs가 FG 전류를 각각 언제, 어떤 단위로 읽는지 확인한다.
---

a56x 보드 파일에서 9 V 어댑터의 충전전류를 검색하면 `2350`이 나온다. 이 숫자를 단말에서 읽은 `battery/current_now`와 비교하려면 두 가지를 먼저 확인해야 한다. **보드가 최종적으로 제안한 값은 얼마인가? FG는 어느 경로의 전류를 읽었는가?**

![충전기는 배터리 충전 목표를 CHG_CTRL12에 설정한다. FG는 배터리 경로의 전류를 측정하고, 모니터에는 mA, sysfs 조회에는 µA로 반환한다.](/IFPMIC/figures/charger-fg-current.svg)

## 보드 파일에서 같은 그룹을 두 번 찾는다

제품 디렉터리 `exynos/device/mx/mx8855/` 아래의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`를 연다. **5176–5181행**에서 `SEC_BATTERY_CABLE_9V_TA`가 속한 `current_group_4`에는 입력전류 상한 1650 mA와 충전전류 목표 2350 mA가 적혀 있다. 파일 아래의 **5511–5517행**은 같은 케이블 표를 다시 열어 이 그룹의 `charging_current`를 `MAX_FCC`로 바꾼다. **5345행**에서 그 값은 **3150 mA**다.

따라서 이 그룹이 제안하는 값은 입력 쪽 1650 mA, 배터리 쪽 3150 mA다. 배터리 정책이 다른 제한까지 고려해 결정한 충전전류 목표를 메인 충전기가 CHG_CTRL12에 쓴다. 한편 입력 전력은 시스템에도 공급되고, 배터리에 흐르는 전류는 충전 단계와 부하에 따라 달라진다. 배터리 전류를 확인하려면 FG로 가야 한다. [두 전류를 결정하는 과정](/IFPMIC/codebook/charger-vote/) · [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

## 같은 FG를 누가 언제 읽었는가?

제품 디렉터리의 `drivers/battery/common/sec_battery.c`에서 `POWER_SUPPLY_PROP_CURRENT_NOW`를 찾는다. 아래 두 호출은 같은 속성을 요청하지만 **호출 시점과 요청 단위**가 다르다.

| 호출 시점 | FG에 보내는 요청 | 결과가 가는 곳 |
|---|---|---|
| 배터리 모니터가 정보를 갱신할 때 | `sec_bat_get_battery_current_info()`가 `SEC_BATTERY_CURRENT_MA`로 요청한다(4135–4142행). | 그때의 mA 값을 `battery->current_now`에 저장한다. |
| 사용자가 `cat /sys/class/power_supply/battery/current_now`를 실행할 때 | `sec_bat_get_property()`가 `SEC_BATTERY_CURRENT_UA`로 FG에 다시 요청한다(7440–7445행). | 이번 조회에서 얻은 µA 값을 `val->intval`로 반환한다. |

잔량을 읽던 때와 비교해 보자. 일반적인 `battery/capacity` 조회는 배터리 드라이버가 앞서 저장한 값을 반환한다. 반면 이 보드의 `current_now` 조회는 FG 레지스터에 그때 들어 있는 결과를 읽는다. 두 요청 사이에 칩의 측정 결과가 갱신됐는지는 이 호출만으로 알 수 없다. [잔량의 갱신과 조회](/IFPMIC/codebook/fuel-gauge/)

## 부호는 FG에서, 단위는 요청 분기에서 확인한다

`drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` **1325–1348행**의 `s2mf301_get_current()`는 RCUR_CC 두 바이트를 합친다. 최상위 비트가 1인 충전 분기는 2의 보수로 크기를 구하고, 방전 분기는 음의 부호를 적용한다. 이 함수의 계산 결과와 로그 단위는 mA다. 같은 파일 **1849–1853행**에서 µA 요청일 때만 결과에 1000을 곱한다.

예를 들어 정상 조회에서 FG가 **−200 mA**를 계산했다면 그 호출의 sysfs 반환값은 **−200000 µA**다. 음수는 이 구현에서 배터리의 방전 방향을 뜻한다. 앞선 모니터 로그와 비교할 때는 단위를 맞춘 뒤 두 기록의 조회 시각을 확인한다. 이 예의 숫자는 단위와 부호를 설명하기 위한 값이다.

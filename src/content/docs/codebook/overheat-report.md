---
title: Not charging이 보이면 배터리 과열 때문인지 어떻게 알까?
description: 배터리와 USB 커넥터의 과열 경로를 구분하고, temp·health·status에 각각 어떤 값이 표시되는지 확인한다.
---

어댑터를 꽂았는데 `battery/status`에 `Not charging`이 표시된다. 이 문자열은 충전 상태를 알려 준다. **어디의 온도가 올라 어떤 보호가 작동했는지** 알려면 온도와 상태 전환 기록을 함께 봐야 한다. 여기서는 a56x EUR open r02에서 USB 커넥터가 정상이고, 일반 유선 충전 중에 배터리 온도가 과열 구간으로 올라간 경우를 읽는다. [온도 센서와 구간 경계](/IFPMIC/codebook/charge-temperature/)

## 같은 과열 상태에서 충전 중지 요청이 둘로 갈린다

배포본 `exynos/device/mx/mx8855/` 아래의 `drivers/battery/common/sec_battery_thermal.c`에서 `sec_bat_thermal_check()`를 연다. USB 커넥터가 정상이면 배터리 온도를 현재 경계와 비교한다(1598–1605행). r02 유선 설정에서 정상 또는 `WARM` 구간으로부터 온도가 올라 **50.0 °C에 도달하면** 과열 구간 `BAT_THERMAL_OVERHEAT`을 선택한다. 보드 파일 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`의 4844행과 4850행에서 변경 확인 횟수 1회와 경계값 500(0.1 °C 단위)을 확인할 수 있다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

구간이 바뀌는 시점에 같은 함수의 1683–1705행은 배터리 전압을 한 번 더 본다. 비교 대상은 셀 전압 `voltage_now`와 r02의 고온 충전전압 설정 `high_temp_float`(보드 파일 5429행)다.

| 과열 구간에 들어갈 때의 셀 전압 | 온도 조건이 제안하는 모드 | 드라이버가 기록하는 상태 |
|---|---|---|
| 4,230 mV 초과 | `BUCK_OFF` | 건강 상태 `OVERHEAT`, 충전 상태 `NOT_CHARGING` |
| 4,230 mV 이하 | `CHARGING_OFF` | 건강 상태 `OVERHEAT`, 충전 상태 `NOT_CHARGING` |

정확히 4,230 mV이면 두 번째 행이다. 두 경우에 보고 상태가 같으므로, 충전기를 어떤 모드로 설정했는지까지 확인하려면 모드 요청과 CHG_CTRL0를 따라간다. [두 중지 요청이 칩에 전달되는 과정](/IFPMIC/codebook/charger-off-modes/)

## sysfs의 세 파일을 함께 읽는다

아래 파일의 공통 경로는 `/sys/class/power_supply/battery/`다. 표는 위의 배터리 과열 처리가 끝났고 다른 표시 조건이 개입하지 않는 경우를 기준으로 한다.

| 파일 | 조회하는 값 | 읽는 방법 |
|---|---|---|
| `temp` | `sec_battery.c` 7474–7476행은 저장된 `battery->temperature`를 반환한다. | 단위는 0.1 °C다. `500`이면 배터리 온도 50.0 °C다. USB 커넥터 온도는 따로 저장한다. |
| `health` | 7359–7372행은 일반 과열 상태를 `POWER_SUPPLY_HEALTH_OVERHEAT`로 전달한다. | 공통 커널이 `Overheat`로 표시한다. |
| `status` | 7331–7333행은 `sec_bat_check_status()`를 호출한다. 일반 경로에서는 저장된 충전 상태를 반환한다(7277–7320행). | 공통 커널이 `Not charging`으로 표시한다. |

문자열과 열거값의 대응은 `kernel-6.6/drivers/power/supply/power_supply_sysfs.c` 79행과 99행에 있다. 세 파일을 차례로 읽으면 각각의 조회 시점에 저장된 값이 나온다. 과열로 **전환된 순간**의 온도는 `thermal zone update` 로그에서 확인한다. 이전 구간과 새 구간, 판정 당시의 배터리·USB 온도가 한 줄에 남는다(온도 파일 1641–1644행).

## Overheat로 표시되는 또 하나의 경로

USB 커넥터 상태가 비정상이면 1598–1599행은 배터리 온도 비교에 앞서 `BAT_THERMAL_OVERHEATLIMIT`을 선택한다. 충전 중 이 구간에 진입하면 내부 건강 상태는 `POWER_SUPPLY_EXT_HEALTH_OVERHEATLIMIT`이 된다(1653–1659행). 그런데 `health` 조회 함수는 이 확장값도 `Overheat`로 변환한다(배터리 파일 7365–7368행).

그래서 `Overheat`와 `Not charging`이 함께 보이더라도 보호를 시작한 센서는 구간 전환 기록에서 구분해야 한다. 배터리 과열 분기는 배터리 기록에 `OH:`를, 커넥터 보호 분기는 `OHL:`를 남긴다. 두 기록의 형식은 `store_battery_log()`에서 확인할 수 있다(온도 파일 1677–1682행, 1703–1707행). [다음 장 · 온도와 완충을 검사하는 순서](/IFPMIC/codebook/monitor-order/)

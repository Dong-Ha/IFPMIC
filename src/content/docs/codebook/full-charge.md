---
title: 충전전류가 줄면 언제 battery/status가 Full이 될까?
description: FG의 현재 전류와 평균 전류, 저장된 잔량, 1차·2차 충전 단계를 따라가며 Full이 보고되는 시점을 찾는다.
---

어댑터를 꽂은 채로 충전이 끝나 갈 때 FG(연료 게이지)가 읽은 전류는 작아진다. 이때 배터리 드라이버가 확인하는 값은 **지금의 전류와 평균 전류**다. 여기에 보드의 완충 조건과 드라이버가 저장한 잔량을 함께 봐야 `battery/status`에 언제 `Full`이 나타나는지 설명할 수 있다. a56x EUR open r02에서 배터리가 보통 온도이고, 재충전이나 배터리 보호 모드에 들어가지 않은 유선 충전을 따라가 보자. [FG가 전류를 읽는 곳](/IFPMIC/codebook/charger-fg-current/) · [하드웨어의 충전 종료](/IFPMIC/deep/charge-completion/)

## 어느 전류를 어떤 기준과 비교할까?

배포 소스의 `exynos/device/mx/mx8855/` 아래에서 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`를 연다. 4876–4878행에는 충전기에 상태를 묻는 `CHGPSY`와 확인 횟수 1회가 적혀 있다. **5425–5426행에서 r02가 1차와 2차 판정 방식을 모두 `FG_CURRENT`로 바꾼다.** 5512–5513행의 종료 전류 설정은 1차 490 mA, 2차 250 mA다. 이는 각 단계의 끝을 가려낼 때 쓸 기준이다. 충전기에 요청하는 고속충전 전류 목표와 용도가 다르다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

이제 `drivers/battery/common/sec_battery.c`를 연다. `sec_bat_get_battery_current_info()`는 FG에 현재 전류와 평균 전류를 각각 mA로 요청해 `battery->current_now`와 `battery->current_avg`에 저장한다(4135–4145행). 비교할 기준은 `set_topoff_current()`가 저장하는 `battery->topoff_condition`이다(878–909행). 모니터가 완충을 검사할 때 쓰는 값은 이 저장값들이므로, 나중에 sysfs에서 전류를 한 번 읽는 것만으로는 당시 판정을 재구성할 수 없다.

## 전류로 통과하는 경우와 잔량으로 통과하는 경우

`sec_bat_check_fullcharged()`는 먼저 사전 조건을 확인하고, 현재 충전 단계에 맞는 검사 방식을 골라 `sec_bat_check_full()`을 부른다(3191–3215행). r02의 일반 전류 경로에는 셀 전압 조건도 있다. 보드 파일 4930–4932행의 `VCELL` 비트와 배터리 파일 2824–2839행의 비교가 연결된다.

| 1차 충전에서 확인할 조건 | 소스에서 일어나는 일 |
|---|---|
| 저장 잔량이 100% 미만이고 셀 전압 등 사전 조건을 통과했다. | 현재 전류와 평균 전류가 **모두 0보다 크고 종료 전류 기준 미만**이면 `full_check_cnt`를 늘린다(3014–3029행). 한 값이라도 기준과 같으면 일반 전류 조건을 통과하지 못한다. r02는 확인 횟수가 1회이므로 두 값이 함께 조건을 만족한 한 번의 검사로 횟수를 채울 수 있다. |
| 저장 잔량이 이미 100%이고 재충전 중이 아니다. | 기준 설정 `arch/arm64/configs/mx8855-sec_defconfig` 275행은 `CONFIG_ENABLE_FULL_BY_SOC=y`다. 이 설정에서는 사전 조건을 통과시키고(2810–2815행), 1차 충전이면 확인 횟수를 채운다(3119–3134행). 따라서 두 전류가 충분히 작아지기 전에도 이 경로로 1차 검사가 끝날 수 있다. |

전류 검사를 통과해도 **저장 잔량이 아직 100% 미만**이면 한 단계가 더 있다. 단일 배터리 경로의 `sec_bat_fullcharged_check()`는 그 잔량을 FG의 `POWER_SUPPLY_PROP_CHARGE_FULL`에 전달하고 확인 횟수를 채워 둔다. 이 분기에서는 배터리 상태를 바로 `FULL`로 쓰지 않는다. 이후 검사에서 잔량 조건까지 만족하면 `sec_bat_do_fullcharged()`를 호출한다(3325–3351행).

## Full을 보고한 뒤에도 2차 충전이 이어진다

`sec_bat_do_fullcharged()`는 먼저 `sec_bat_set_charging_status()`로 상태를 `POWER_SUPPLY_STATUS_FULL`로 설정한다. 그런 뒤 1차 완료라면 내부 단계를 `2ND`로 바꾸고, 2차 종료 전류를 제안하며 충전을 계속 요청한다. 2차까지 마치면 단계를 `NONE`으로 바꾸고 일반 경로에서 충전 중지를 요청한다(3249–3268행). **같은 Full 상태에서도 내부 충전 단계는 다를 수 있다.**

`cat /sys/class/power_supply/battery/status`의 요청은 `sec_bat_get_property()`의 `STATUS` 분기로 들어간다(7331–7333행). `sec_bat_check_status()`가 별도 표시 조건에 해당하지 않으면 저장된 상태를 반환하고(7277–7320행), `kernel-6.6/drivers/power/supply/power_supply_sysfs.c` 80행의 대응표가 이를 `Full`로 표시한다. 반면 `battery/capacity`는 정수 백분율이다. 이쪽에는 완충 상태에서 조건에 따라 100을 반환하는 별도 분기가 있다(7460–7473행). [FG와 보고 잔량](/IFPMIC/codebook/fuel-gauge/) · [다음 장 · 케이블을 그대로 둔 뒤의 재충전](/IFPMIC/codebook/recharge/)

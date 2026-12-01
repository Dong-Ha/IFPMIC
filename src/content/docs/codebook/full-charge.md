---
title: 충전전류가 줄면 언제 battery/status가 Full이 될까?
description: FG에서 읽은 두 전류가 완충 기준을 만족한 시점과 배터리 드라이버가 Full을 보고하는 시점을 구분한다.
---

충전이 끝나 갈 무렵, 연료 게이지(FG)에서 읽은 전류가 1차 종료 전류인 490 mA보다 낮아졌다. 이때 단말에서 `battery/status`를 읽으면 벌써 `Full`이 보일까? 답을 찾으려면 배터리 드라이버가 **전류를 검사하는 시점**과 **검사 후 저장된 잔량을 확인해 상태를 바꾸는 시점**을 차례로 봐야 한다. 여기서는 a56x EUR open r02의 정상 온도에서 일반 유선 충전이 진행 중이고, 재충전과 배터리 보호 모드는 꺼져 있다고 가정한다. [FG가 전류를 읽는 곳](/IFPMIC/codebook/charger-fg-current/) · [하드웨어의 충전 종료](/IFPMIC/deep/charge-completion/)

## 어느 전류를 어떤 기준과 비교할까?

배포 소스의 `exynos/device/mx/mx8855/` 아래에서 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`를 연다. 4876–4878행의 초기 설정은 충전기에 상태를 묻는 방식(`CHGPSY`)과 확인 횟수 1회다. r02 설정은 **1차와 2차 모두 FG 전류로 판정**하도록 방식을 바꾼다(5425–5426행). 보드의 종료 전류 기준은 **1차 490 mA, 2차 250 mA**다(5512–5513행). 충전이 끝나 가는지를 판정할 때 쓰는 값이다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

이제 `drivers/battery/common/sec_battery.c`에서 두 함수를 찾는다. `sec_bat_get_battery_current_info()`는 모니터가 갱신될 때 FG에서 **현재 전류와 평균 전류**를 mA로 읽어 각각 `battery->current_now`와 `battery->current_avg`에 저장한다(4135–4145행). `set_topoff_current()`는 그 시점에 적용할 종료 전류를 `battery->topoff_condition`에 저장한다(878–909행). 완충 검사에서 비교하는 값은 이 세 가지다.

## 전류로 통과하는 경우와 잔량으로 통과하는 경우

`sec_bat_check_fullcharged()`는 먼저 사전 조건을 검사한 뒤, 충전 단계에 맞는 판정 방식을 골라 `sec_bat_check_full()`을 호출한다(3191–3215행). 1차 충전에서는 저장 잔량에 따라 다음 두 경로를 읽을 수 있다.

| 드라이버에 저장된 잔량 | 1차 완충 검사를 통과하는 조건 |
|---|---|
| 100% 미만 | r02는 셀 전압 조건(`VCELL`)을 사용한다. 셀 전압이 기준 이상이어야 전류 검사로 넘어간다(보드 파일 4930–4932행, 배터리 파일 2824–2839행). 현재 전류와 평균 전류가 **각각 0 mA 초과, 종료 전류 미만**이면 카운터를 올린다(3014–3029행). 1차 기준이 490 mA일 때 어느 하나라도 정확히 490 mA라면 이 조건을 충족하지 않는다. 두 값이 함께 조건을 만족하면 보드가 정한 1회를 채운다. |
| 100% | 기준 커널 설정은 `CONFIG_ENABLE_FULL_BY_SOC=y`다(`arch/arm64/configs/mx8855-sec_defconfig` 275행). 재충전 중이 아니면 사전 조건을 곧바로 통과한다(2810–2815행). 이어서 1차 충전 분기가 카운터에 필요한 횟수를 직접 채운다(3119–3134행). 이 경우에는 전류가 종료 기준까지 내려오기 전에도 검사를 통과할 수 있다. |

검사를 통과한 뒤에는 호출자인 `sec_bat_fullcharged_check()`로 돌아온다(3325–3351행). 단일 배터리 경로에서 **저장 잔량이 100% 미만**이면 현재 잔량을 FG의 `POWER_SUPPLY_PROP_CHARGE_FULL` 속성에 쓰고 카운터를 설정 횟수로 맞춘다. 이때 배터리의 보고 상태는 그대로다. **저장 잔량이 100%인 상태로 검사를 통과**하면 `sec_bat_do_fullcharged()`가 상태를 바꾼다.

## Full을 보고한 뒤에도 2차 충전이 이어진다

`sec_bat_do_fullcharged()`는 먼저 배터리 상태를 `POWER_SUPPLY_STATUS_FULL`로 설정한다. 그다음 동작은 방금 끝난 단계에 따라 달라진다(3249–3268행).

| 방금 끝난 단계 | 내부 충전 단계와 충전기에 보낼 요청 |
|---|---|
| 1차 | 내부 단계를 `2ND`로 바꾸고 2차 종료 전류를 제안한다. 충전은 계속 요청한다. |
| 2차 | 내부 단계를 `NONE`으로 바꾼다. 일반 경로에서는 완충을 이유로 충전 중지를 요청한다. |

`cat /sys/class/power_supply/battery/status`를 실행하면 `sec_bat_get_property()`의 상태 조회 분기가 `sec_bat_check_status()`를 호출한다(7331–7333행). 별도 표시 조건이 없으면 이 함수는 저장된 상태를 반환한다(7277–7320행). 커널의 `kernel-6.6/drivers/power/supply/power_supply_sysfs.c` 80행에서 이 상태에 대응하는 문자열이 `Full`이다. 따라서 **1차가 끝나 2차 충전 중일 때도 같은 문자열이 보인다.**

잔량을 표시하는 `battery/capacity`는 별도 속성이다. 일반 조회에서는 저장 잔량을 쓰고, 완충 상태에서 추가 조건을 만족하면 100을 반환한다(7460–7473행). 완충 판정 당시의 잔량을 추적할 때는 모니터가 저장한 값과 이후 sysfs가 표시한 값을 구분해 읽는다. [FG와 보고 잔량](/IFPMIC/codebook/fuel-gauge/) · [다음 장 · 완충 후 재충전](/IFPMIC/codebook/recharge/)

일반 유선 충전에서 2차 완료 후 요청한 충전 중지 모드는 S2MF301의 벅 변환기를 계속 사용할 수 있게 한다. [충전 중지와 벅 전력 경로](/IFPMIC/codebook/charger-off-modes/)

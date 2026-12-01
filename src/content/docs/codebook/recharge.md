---
title: 완충 후 케이블을 그대로 두면 언제 충전을 다시 시작할까?
description: r02가 셀 전압을 어떤 기준과 비교하는지 확인하고, 충전 단계를 바꿔 재충전을 요청하는 분기까지 따라간다.
---

유선 어댑터를 꽂아 둔 채 2차 충전까지 마쳤다. 배터리 드라이버의 상태는 `FULL`이고 내부 충전 단계는 `NONE`이다. 여기서 정상 온도를 유지하고 별도의 배터리 보호 정책이 개입하지 않으면, r02의 모니터는 **셀 전압이 재충전 기준 이하로 내려왔는지** 확인한다. [앞 장 · 완충 표시와 충전 단계](/IFPMIC/codebook/full-charge/)

## 보드에 적힌 98과 실제로 비교하는 값

`exynos/device/mx/mx8855/` 아래의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` 4934–4937행에는 재충전 확인 횟수 1회와 잔량 기준 98%가 적혀 있다. 이 값들을 해석하려면 그 사이의 `recharge_condition_type`을 먼저 본다. r02가 선택한 `SEC_BATTERY_RECHARGE_CONDITION_VCELL`은 **현재 셀 전압**을 비교하라는 뜻이다. 잔량 기준 98%는 `SOC` 조건 비트를 선택한 경우에 쓰인다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

r02에는 재충전 전압을 직접 지정하는 속성이 없다. 이 경우 `drivers/battery/common/sec_battery_dt.c` 2030–2037행은 보드의 충전전압 설정에서 여유 전압을 뺀다. 충전전압은 4,480 mV(보드 파일 5344행, 5428행), 여유 전압은 70 mV(`sec_battery.h` 214행)이므로 **초기 재충전 기준은 4,410 mV**다. 사용 중에는 배터리 열화 단계에 따라 이 값이 갱신될 수 있다(`sec_battery.c` 2570–2583행). [충전 종료와 재충전의 전압 차이](/IFPMIC/deep/charge-completion/)

## 모니터가 다시 충전을 요청하기까지

아래 행 번호는 `drivers/battery/common/sec_battery.c` 기준이다.

| 코드에서 확인할 곳 | 이 단계에서 읽거나 바꾸는 값 |
|---|---|
| 셀 전압 갱신 · 4094–4100행 | 모니터가 FG에서 셀 전압을 mV로 읽어 `battery->voltage_now`에 저장한다. |
| 기준과 비교 · 2327–2365행 | `sec_bat_check_recharge()`는 `FULL`이고 내부 단계가 `NONE`일 때 `voltage_now <= recharging_voltage`를 검사한다. 초기 기준을 그대로 쓴다면 정확히 4,410 mV도 포함한다. |
| 횟수 확인 · 2411–2429행 | 조건을 만족하면 `recharge_check_cnt`를 늘린다. r02는 한 번이면 설정 횟수에 도달해 참을 반환한다. 일반 검사에서 조건을 만족하지 못하면 카운터를 0으로 되돌린다. |
| 재충전 요청 · 2519–2528행, 2548–2554행 | `sec_bat_voltage_check()`는 내부 단계를 `1ST`로 바꾸고 `is_recharging`을 참으로 설정한다. 케이블 조건으로 충전을 요청하고, 앞서 완충 조건이 제안했던 종료 전류와 충전 모드 제한을 해제한다. |

로그에서는 두 전압을 짝지어 읽으면 된다. `recharging voltage`는 **이번 검사에 적용할 기준**이고, `Re-charging by VCELL` 뒤의 숫자는 **조건을 충족했을 때의 셀 전압**이다. 이 경로에서 재개 여부를 나타내는 값은 `is_recharging`이다. 별도 표시 조건이 없으면 재충전이 시작된 뒤에도 `battery/status`에서 `Full`을 볼 수 있다.

같은 파일의 `battery status full -> charging` 로그는 다른 상황을 가리킨다(2453–2516행). 예를 들어 `FULL`을 보고하면서 2차 충전 중일 때, 잔량과 전압이 각각의 기준보다 낮아지면 드라이버는 상태를 `CHARGING`으로 바꾸고 `is_recharging`을 **거짓**으로 둔다. 두 로그를 구분하면 완충 후 대기하다 다시 충전한 것인지, 진행 중인 충전의 보고 상태를 바꾼 것인지 알 수 있다. [다음 장 · 온도에 따른 충전 제한](/IFPMIC/codebook/charge-temperature/)

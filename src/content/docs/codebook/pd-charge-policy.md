---
title: PD 어댑터가 제시한 전류는 어떻게 충전 설정이 될까?
description: 고정 PDO에서 입력전류 상한을 읽고, 같은 PDO의 전력으로 배터리 충전전류 목표를 구하는 과정을 따라간다.
---

PD 어댑터는 공급할 수 있는 고정 전압과 그 전압에서의 최대 전류를 짝지어 알린다. 각 쌍이 고정 PDO(Power Data Object) 하나다. 단말이 한 항목을 선택해 요청하고 어댑터가 전원 준비 완료 메시지인 `PS_RDY`를 보내면, 배터리 드라이버는 어느 항목으로 충전 설정을 계산할까? 여기서는 고정 PDO만 제공하는 어댑터에 연결해 메인 충전기로 충전하는 일반 유선 PD 경로(`SEC_BATTERY_CABLE_PDIC`)를 따라간다. [PDIC 기본 장 · 고정 전원 계약](/IFPMIC/codebook/pdic/)

## 요청한 번호가 현재 PDO 번호로 전달된다

소스 경로는 `exynos/device/mx/mx8855/` 기준이다.

1. **PD 정책이 전원 전환 완료를 확인한다.** `drivers/usb/typec/slsi/common/usbpd_policy.c`에서 `PS_RDY`를 받은 정책은 다음 상태를 Ready로 정하고 `usbpd_manager_short_check()`를 호출한다(1453행, 1465–1468행).
2. **PD 매니저가 현재 번호를 기록하고 배터리에 알린다.** 같은 디렉터리의 `usbpd_manager.c`에서 위 함수는 `short_check_work`를 예약한다(2325–2331행). 이 작업은 요청할 때 선택한 번호(`selected_pdo_num`)를 현재 번호(`current_pdo_num`)에 복사한다. 이어 배터리로 전원 상태 알림(`PDIC_NOTIFY_ID_POWER_STATUS`)을 보내는 경로를 호출한다(2314–2320행, 1086–1096행).
3. **배터리 드라이버가 알림을 처리한다.** `drivers/battery/common/sec_battery.c`의 Type-C 콜백은 전원 상태 알림을 `usb_typec_handle_id_power_status()`에 넘긴다(9490–9492행). `battery->pdic_attach`가 꺼져 있으면 전달받은 상태 전체를 복사한다. 이미 연결을 처리 중이면 선택 번호와 현재 번호를 갱신한 뒤 입력전류와 충전전류를 차례로 계산한다(8917–8933행). 유선 PD 케이블 작업에서도 두 계산 함수를 호출한다(5641–5647행).

두 함수 모두 **현재 PDO 번호**로 목록을 조회한다. 로그에 여러 전압이 나열돼 있다면 `power_list[current_pdo_num]` 한 항목부터 읽으면 된다.

## 같은 PDO에서 두 전류가 나오는 이유

| 정할 값 | 현재 PDO를 사용하는 방법 | 계산 결과를 전달하는 곳 |
|---|---|---|
| 입력전류 상한(ICL) | `sec_bat_get_input_current_in_power_list()`는 현재 항목의 최대 전류(`max_current`)를 읽는다(1332–1355행). | `input_vote`의 `VOTER_CABLE` |
| 배터리 충전전류 목표(FCC) | `sec_bat_get_charging_current_in_power_list()`는 PDO의 최대 전압과 최대 전류로 전력을 구한다. 이를 보드에 설정된 충전전압 기준으로 배터리 쪽 전류로 환산한 뒤, 보드 상한(`max_charging_current`)과 비교해 작은 값을 택한다(1363–1379행). | 케이블 표의 `fast_charging_current`에 저장한 뒤 `fcc_vote`의 `VOTER_CABLE`에 올린다(1396–1399행). |

예를 들어 현재 PDO가 **9 V에서 최대 2 A**를 제공한다고 가정하자. 보드 쪽에는 a56x r02에 명시된 충전전압 기준 **4,480 mV**(`MAX_FV`)와 충전전류 상한 **3,150 mA**(`MAX_FCC`)를 사용한다. 보드 파일 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`의 5344–5345행, 5428행, 5443행에서 확인할 수 있다.

- **입력전류 상한은 2,000 mA다.** 드라이버가 현재 PDO의 최대 전류를 그대로 후보로 올린다.
- **배터리 충전전류 목표는 3,150 mA다.** PDO의 전력은 `9000 × 2000 / 1000 = 18000` mW다. 배터리 쪽 기준 전압으로 환산하면 `18000 × 1000 / 4480`의 정수 결과는 4,017 mA다. 보드 상한이 더 낮으므로 3,150 mA를 후보로 올린다. 단위 변환식은 `drivers/battery/common/sec_battery.h` 209–211행에 있다.

같은 9 V라도 배터리 드라이버가 케이블을 어떻게 분류했는지에 따라 계산의 출발점이 다르다. `SEC_BATTERY_CABLE_9V_TA`는 보드의 케이블 표에서 시작하고, 이 장의 `SEC_BATTERY_CABLE_PDIC`는 현재 PDO에서 시작한다. 이 예에서 3,150 mA는 배터리 정책이 제안하는 목표다. 실제 배터리 전류에는 시스템 부하와 변환 손실도 영향을 준다. 충전기에 전달한 설정은 다른 제한까지 적용한 결과에서, 실제 배터리 전류는 FG에서 확인한다. [9 V 어댑터의 케이블 표](/IFPMIC/codebook/charger-vote/) · [Charger의 설정 레지스터](/IFPMIC/codebook/charger/) · [FG의 배터리 전류 측정값](/IFPMIC/codebook/charger-fg-current/)

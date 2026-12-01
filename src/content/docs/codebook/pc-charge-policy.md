---
title: PC에 꽂으면 USB 데이터 경로가 열린다. 충전전류는 누가 정할까?
description: 일반 PC 포트의 MUIC 판정이 a56x의 Type-C 매니저를 거쳐 배터리 드라이버의 USB 전류 후보로 이어지는 과정을 읽는다.
---

단말을 데이터 케이블로 PC의 일반 USB 포트(SDP)에 연결했다. MUIC는 상대를 `ATTACHED_DEV_USB_MUIC`로 판정한다. 이 결과로 단말은 두 가지 일을 한다. D+와 D−를 USB 경로에 연결하고, 배터리 드라이버에 어떤 포트가 연결됐는지 알린다. 여기서는 절전 중이 아닌 단말이 새 SDP 연결을 받아들이고, 별도 PD 계약이나 높은 Type-C 전류 광고가 없는 경우를 따라간다. [MUIC의 포트 판정](/IFPMIC/codebook/muic/)

## 같은 판정이 스위치와 알림으로 이어진다

소스 경로는 `exynos/device/mx/mx8855/` 기준이다. `drivers/muic/slsi/platform/muic_platform_layer.c`의 **521–526행**을 보면 USB 분기가 데이터 스위치 선택을 요청한다. 이어 **569–575행**에서 알림 조건을 만족하면 연결 종류를 저장하고 `MUIC_SEND_NOTI_ATTACH`로 전달한다. 스위치 선택 함수에는 충전전류 인자가 없다. 전류를 정하는 코드를 찾으려면 **알림에 실린 연결 종류**를 따라간다.

| 확인할 곳 | 전달받은 값으로 하는 일 |
|---|---|
| Type-C 매니저 · `drivers/usb/typec/manager/usb_typec_manager_notifier.c` | 1565–1566행에서 MUIC 알림을 구독한다. `manager_handle_muic()`의 1102–1116행은 USB 연결을 분류하고, 1180–1188행의 일반 연결 분기는 케이블 종류를 담아 배터리 앞으로 이벤트를 보낸다. |
| 배터리의 알림 수신 · `drivers/battery/common/sec_battery.c` | 기준 `arch/arm64/configs/mx8855-sec_defconfig` 188행은 `CONFIG_USB_TYPEC_MANAGER_NOTIFIER=m`이다. 이 설정에서는 10085–10098행의 `manager_notifier_register()`로 등록한 콜백이 받는다. 9487–9489행이 연결 알림을 `usb_typec_handle_id_attach()`로 보낸다. |
| 배터리의 케이블 분류 · 같은 파일 | 8679–8681행에서 수신한 MUIC 종류를 저장하고 `sec_bat_cable_check()`에 넘긴다. 8377–8381행에서 `ATTACHED_DEV_USB_MUIC`가 배터리의 분류값 `SEC_BATTERY_CABLE_USB`로 바뀐다. |

## USB로 분류한 뒤 어떤 전류를 제안하는가?

새 유선 연결을 처리하는 일반 경로에서는 `usb_typec_handle_after_id()`가 케이블 작업을 예약한다(9432–9445행). `sec_bat_cable_work()`는 현재 케이블 종류를 인덱스로 사용해 충전전류와 입력전류를 각각 `VOTER_CABLE` 후보로 올린다(6346–6349행).

a56x EUR open r02의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` **5229–5236행**에서 `SEC_BATTERY_CABLE_USB`가 속한 그룹을 찾을 수 있다. USB의 기본 후보는 **입력 상한 475 mA, 배터리 충전 목표 550 mA**다. `drivers/battery/common/sec_battery_dt.c` 617–628행은 표를 채우고, 643–646행은 USB 항목을 기본값으로 보관한다.

포트를 판정한 시점과 PC가 USB 장치를 구성한 시점에는 적용 조건이 다를 수 있다. 배터리 파일 **5466–5489행**의 `sec_bat_set_usb_configure()`에서 그 차이를 볼 수 있다.

| USB 상태를 통지받았을 때 | 배터리 드라이버의 동작 |
|---|---|
| 아직 구성되지 않음(`USB_CURRENT_UNCONFIGURED`) | 케이블이 USB이고 저전력 충전 모드가 아니면 `VOTER_USB_100MA`를 활성화해 두 전류에 각각 100 mA 제한을 제안한다. |
| High-Speed로 구성됨(`USB_CURRENT_HIGH_SPEED`) | 100 mA 제한을 해제한다. USB 케이블이면 배터리 충전 쪽과 입력 쪽에 각각 보드의 USB 기본값을 다시 제안한다. |

따라서 `USB DETECTED`는 **포트 종류를 판정한 기록**이다. 그 순간의 충전 설정을 알고 싶다면 USB 구성 상태와 활성 전류 후보를, 배터리에 실제로 흐른 전류를 알고 싶다면 FG의 조회값을 확인한다. [설정값과 FG 측정값](/IFPMIC/codebook/charger-fg-current/)

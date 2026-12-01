---
title: PC에 꽂으면 USB 데이터 경로가 열린다. 충전전류는 누가 정할까?
description: MUIC가 일반 PC 포트를 판정한 뒤, 배터리 드라이버가 케이블 종류와 USB 구성 상태에 따라 두 전류를 정하는 과정을 따라간다.
---

데이터 케이블로 단말을 PC의 일반 USB 포트(SDP)에 연결하면 MUIC는 포트 종류를 `ATTACHED_DEV_USB_MUIC`로 판정한다. 이 판정은 두 곳에서 쓰인다. MUIC는 D+와 D− 신호선을 USB 데이터 경로에 연결하고, 배터리 드라이버는 포트 종류를 전달받아 충전에 사용할 전류를 정한다. 여기서는 저전력 충전 모드가 꺼져 있고, 별도의 PD 계약이나 Type-C의 추가 전류 허용 표시가 없는 경우를 따라간다. [MUIC의 포트 판정](/IFPMIC/codebook/muic/)

## 같은 판정이 스위치와 알림으로 이어진다

소스 경로는 `exynos/device/mx/mx8855/` 기준이다. `drivers/muic/slsi/platform/muic_platform_layer.c` **521–526행**에서 USB 분기는 데이터 스위치에 USB 경로를 선택하도록 요청한다. **569–575행**에서는 알림 조건을 만족하면 연결 종류를 저장하고 `MUIC_SEND_NOTI_ATTACH`로 알린다. 충전 정책까지 따라가려면 이 알림에 담긴 **케이블 종류**를 보면 된다.

| 소스에서 찾을 곳 | 케이블 종류가 전달되는 과정 |
|---|---|
| Type-C 매니저 · `drivers/usb/typec/manager/usb_typec_manager_notifier.c` | 1565–1566행에서 MUIC 알림을 구독한다. `manager_handle_muic()`는 USB 연결을 분류하고(1102–1116행), 일반 연결 분기에서 배터리를 수신자로 지정해 이벤트 전달을 예약한다(1180–1188행). |
| 배터리의 알림 콜백 · `drivers/battery/common/sec_battery.c` | `arch/arm64/configs/mx8855-sec_defconfig` 188행에는 `CONFIG_USB_TYPEC_MANAGER_NOTIFIER=m`이 설정돼 있다. 이 구성에서는 배터리 드라이버가 `usb_typec_handle_notification()`을 등록하고(10085–10098행), 이 콜백이 연결 알림을 `usb_typec_handle_id_attach()`에 넘긴다(9487–9489행). |
| 배터리의 케이블 분류 · 같은 파일 | 연결 처리 함수는 MUIC 종류를 저장하고 `sec_bat_cable_check()`를 호출한다(8679–8681행). 이 함수는 `ATTACHED_DEV_USB_MUIC`를 배터리 드라이버의 분류값인 `SEC_BATTERY_CABLE_USB`로 바꾼다(8377–8381행). |

## USB로 분류한 뒤 어떤 전류를 제안하는가?

새 유선 연결을 처리하는 일반 경로에서 `usb_typec_handle_after_id()`는 케이블 작업을 예약한다(9432–9445행). 이 작업을 수행하는 `sec_bat_cable_work()`는 현재 케이블 종류로 표를 조회한다. 충전전류와 입력전류를 각각 해당 전류의 `VOTER_CABLE` 후보로 올린다(6346–6349행).

a56x EUR open r02의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` **5229–5236행**을 보면 USB의 기본 후보는 **입력전류 상한 475 mA, 배터리 충전전류 목표 550 mA**다. `drivers/battery/common/sec_battery_dt.c`는 케이블별 표를 채운 뒤(617–628행) USB 항목의 두 값을 기본값으로 보관한다(643–646행).

MUIC가 판정한 포트 종류가 같아도 PC가 단말을 USB 장치로 구성했는지에 따라 전류 제한이 달라진다. `sec_battery.c` **5466–5489행**의 `sec_bat_set_usb_configure()`에서 다음 두 경우를 비교할 수 있다.

| 배터리 드라이버가 통지받은 USB 상태 | 입력전류와 충전전류에 미치는 영향 |
|---|---|
| 아직 구성되지 않음(`USB_CURRENT_UNCONFIGURED`) | 케이블 종류가 USB이고 저전력 충전 모드가 꺼져 있으면 `VOTER_USB_100MA`를 활성화한다. 입력과 배터리 양쪽에 각각 100 mA 제한을 추가한다. |
| High-Speed로 구성됨(`USB_CURRENT_HIGH_SPEED`) | 양쪽의 100 mA 제한을 해제한다. 케이블 종류가 USB이면 `VOTER_CABLE`에 입력 475 mA와 충전 550 mA를 다시 제안한다. |

따라서 로그에 `USB DETECTED`가 있으면 포트 종류까지 확인한 것이다. 그 시점의 충전 설정은 USB 구성 상태와 활성화된 전류 제한을 함께 봐야 알 수 있다. 배터리에 실제로 흐른 전류는 같은 시점에 FG가 측정한 값에서 확인한다. [설정값과 FG 측정값](/IFPMIC/codebook/charger-fg-current/)

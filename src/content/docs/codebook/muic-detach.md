---
title: PC에서 케이블을 뽑으면 USB 신호선은 어떻게 될까?
description: SDP 분리 인터럽트에서 연결 종류를 지우는 줄과 D+·D− 스위치에 OPEN을 요청하는 줄을 찾아간다.
---

[MUIC 기본 장](/IFPMIC/codebook/muic/)에서 PC의 일반 USB 포트(SDP)에 연결한 단말은 상대를 `ATTACHED_DEV_USB_MUIC`로 저장하고 D+·D− 스위치를 USB 쪽으로 선택했다. 이제 그 케이블을 뽑는다. 확인할 곳은 둘이다. 메모리의 `attached_dev`에는 연결 종류가 남고, 칩의 `MANUAL_SW_CTRL`에는 데이터 신호선의 경로가 남는다.

## 분리 이벤트가 공통 계층으로 넘어가는 조건

제품 디렉터리의 `drivers/muic/slsi/s2mf301/s2mf301-muic.c` **1694–1755행**에서 `s2mf301_muic_detach_isr()`를 연다. 검출 정보를 다시 읽은 뒤, 이미 분리된 종류이면 공통 처리 호출을 건너뛴다. 기준 defconfig에는 `CONFIG_MUIC_SUPPORT_PDIC=y`가 있다. 이 분기에서 Type-C 운용 모드라면 `muic_platform_get_pdic_cable_state()`가 거짓일 때 공통 분리 처리를 호출한다. 다른 운용 모드는 곧바로 공통 처리로 들어간다. 따라서 이 IRQ가 찍힌 뒤 어디까지 진행했는지는 기존 연결 종류와 PDIC 쪽 케이블 상태를 함께 봐야 한다.

## 연결 기록과 스위치를 각각 따라간다

| PC의 USB 연결을 해제하는 지점 | 코드에서 달라지는 것 |
|---|---|
| 공통 파일 `drivers/muic/slsi/platform/muic_platform_layer.c` 584–589행, 617–621행, 648–659행 | 이전 연결 종류를 지역 변수에 보관한다. USB 분기는 공통 마무리로 내려가 `sdata->attached_dev`에 `ATTACHED_DEV_NONE_MUIC`를 쓴다. 깨어 있으면 이전 종류로 분리 알림을 보내고, suspend 중이면 나중에 알리도록 표시한다. 이어 `MUIC_PATH_OPEN`을 요청한다. |
| 같은 공통 파일 100–110행 → 칩 파일 2258행, 862–875행 | OPEN 요청이 함수 포인터 `set_switch_to_open`을 거쳐 `s2mf301_ops_com_to_open()`에 도달한다. 이 함수가 칩 경로 선택 함수에 `S2MF301_PATH_OPEN`을 넘긴다. |
| 칩 파일 510–556행 | 일반 경로에서 기존 레지스터를 읽고 스위치 필드의 비트를 지운다. 전체 값이 바뀌면 쓰고 다시 읽는다. 보호용 hiccup 모드가 활성화된 분기는 별도 필드값을 선택한다. |

OPEN은 커넥터의 D+·D−를 USB 데이터 경로에서 떼는 스위치 선택이다. **소프트웨어가 연결 종류를 NONE으로 바꾼 줄은 OPEN을 요청하기 전에 있다.** 분리 알림만 관측했다면, 실제 스위치 설정까지 확인할 다음 위치는 마지막 행의 레지스터 읽기다. [하드웨어 편 · MUIC 스위치](/IFPMIC/deep/muic-switch/)

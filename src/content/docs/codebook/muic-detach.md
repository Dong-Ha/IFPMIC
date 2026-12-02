---
title: PC에서 케이블을 뽑으면 USB 신호선은 어떻게 될까?
description: PC 연결을 해제할 때 드라이버가 연결 기록을 지우는 시점과 D+·D− 스위치에 OPEN을 요청하는 시점을 구분한다.
---

PC의 일반 USB 포트(SDP)에 연결한 상태에서 케이블을 뽑는다. 분리 전후를 비교하려면 두 곳을 보면 된다. `attached_dev`는 드라이버가 기억하는 연결 종류이고, `MANUAL_SW_CTRL`은 칩이 D+와 D−를 어느 경로에 연결하도록 설정했는지 보여 주는 레지스터다. [MUIC 기본 장 · PC 연결과 스위치](/IFPMIC/codebook/muic/)

## 분리 이벤트가 공통 계층으로 넘어가는 조건

제품 디렉터리의 `drivers/muic/slsi/s2mf301/s2mf301-muic.c` **1694–1755행**에서 `s2mf301_muic_detach_isr()`를 찾는다. 이 함수는 칩의 검출 정보를 다시 읽는다. 드라이버에 기존 연결 기록이 없으면 공통 분리 처리를 건너뛴다. 기준 빌드 설정(`CONFIG_MUIC_SUPPORT_PDIC=y`)에서 Type-C 운용 모드인 경우에는 `muic_platform_get_pdic_cable_state()`도 확인한다. 이 함수가 거짓을 반환해야 공통 분리 처리를 호출한다. 다른 운용 모드에서는 이 검사를 거치지 않는다.

## 연결 기록과 스위치를 각각 따라간다

| PC의 USB 연결을 해제하는 지점 | 코드에서 달라지는 것 |
|---|---|
| 공통 파일 `drivers/muic/slsi/platform/muic_platform_layer.c` 584–589행, 617–621행, 648–659행 | 이전 연결 종류를 지역 변수에 보관한 뒤, USB 분기에서 공통 마무리 코드로 이동한다. 먼저 `attached_dev`를 `ATTACHED_DEV_NONE_MUIC`로 바꾼다. 일시 중단(suspend) 상태이면 알림을 미루고, 그 밖에는 이전 연결 종류를 담아 분리를 알린다. 이어 `MUIC_PATH_OPEN`을 요청한다. |
| 같은 공통 파일 100–110행 → 칩 파일 2258행, 862–875행 | OPEN 요청이 함수 포인터 `set_switch_to_open`을 거쳐 `s2mf301_ops_com_to_open()`에 도달한다. 이 함수가 칩 경로 선택 함수에 `S2MF301_PATH_OPEN`을 넘긴다. |
| 칩 파일 510–556행 | 일반 경로에서 기존 레지스터를 읽고 스위치 필드의 비트를 지운다. 전체 값이 바뀌면 쓰고 다시 읽는다. 보호용 hiccup 모드가 활성화된 분기는 별도 필드값을 선택한다. |

OPEN을 선택하면 커넥터의 D+와 D−를 USB 데이터 경로에서 분리한다. 이때 **연결 기록을 NONE으로 바꾸는 동작이 OPEN 요청보다 먼저**다. 분리 알림이 남았을 때 칩 설정까지 확인하려면 `MANUAL_SW_CTRL`의 스위치 필드를 읽는다. [하드웨어 편 · MUIC 스위치](/IFPMIC/deep/muic-switch/)

[실험실 · PC 연결과 분리를 한 단계씩 관찰하기](/IFPMIC/lab/muic/)

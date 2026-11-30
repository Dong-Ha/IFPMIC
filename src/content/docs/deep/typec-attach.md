---
title: PDIC · 첫 메시지 전의 방향과 역할
description: 같은 Sink 포트에 플러그를 반대로 꽂으면 Source의 Rp와 연결된 활성 경로가 CC1에서 CC2로 옮겨간다. 두 경우 모두 포트의 역할은 Sink다.
sidebar:
  order: 8
---

어댑터가 첫 Source_Capabilities 메시지를 보내기 전에도 단말은 케이블이 어느 방향으로 꽂혔고 어느 포트가 전력을 공급할지 판단해야 한다. 여기서는 일반 USB Type-C 공급 포트와 수전 포트 한 쌍을 본다. TUSB320은 **연결을 판단하는 CC 로직**을 읽기 위한 부품이다. PD 메시지 협상은 뒤 단계에서 PD 지원 컨트롤러가 맡는다.

## 플러그를 뒤집으면 바뀌는 것

공급 쪽(Source)은 CC 핀에 풀업 종단 **Rp**를, 수전 쪽(Sink)은 풀다운 종단 **Rd**를 제공한다. 종단은 핀에 붙여 상대가 감지할 수 있는 전기적 조건을 만드는 회로다. 케이블의 CC 선으로 Rp와 Rd가 만나면 핀 전압이 달라지고, CC 검출부가 그 변화를 읽는다.

![같은 Sink 포트에 플러그를 반대로 꽂으면 Source의 Rp와 연결된 활성 경로가 CC1에서 CC2로 옮겨간다. 두 경우 모두 포트의 역할은 Sink다.](/IFPMIC/figures/typec-attach.svg)

그림에서는 상대 포트와 전력 역할을 고정하고 단말 쪽 플러그 방향만 바꿨다. 어느 핀에서 상대 종단이 감지되는지가 **방향**의 단서다. 누가 Rp를 제공하고 누가 Rd를 제공하는지는 **초기 전력 역할**의 단서다. 케이블을 뒤집어도 동일한 단말은 계속 전력을 받을 수 있다. TUSB320의 Sink 연결 판정에는 VBUS 감지도 쓰인다. [TUSB320 기능블록도와 CC 검출, 9쪽](https://www.ti.com/lit/ds/symlink/tusb320.pdf#page=9)

## 한 포트가 처음에는 어느 쪽도 될 수 있다면

양쪽 전력 역할을 지원하는 포트를 **DRP(Dual-Role Power)**라고 한다. 미연결 상태의 DRP는 Rp를 제시하는 구간과 Rd를 제시하는 구간을 번갈아 갖는다. 고정 Source에 연결하면 DRP가 Rd를 제시한 구간에 상대 Rp가 감지된다. 반대로 고정 Sink에 연결하면 DRP가 Rp를 제시한 구간에 상대 Rd가 감지된다. 칩은 연결 대기 상태에서 필요한 조건이 안정적으로 유지되는지 확인한 뒤 Attached.SNK 또는 Attached.SRC로 들어간다. 이 교대 동작은 케이블을 꽂기 전 역할 탐색에 해당한다. [TUSB320 표 7-4 · 미연결·연결 대기·연결 상태, 13쪽](https://www.ti.com/lit/ds/symlink/tusb320.pdf#page=13)

## VCONN은 케이블 안의 칩에 전원을 보낸다

전자 표식 칩(**E-Marker**)이 들어 있는 케이블은 자신이 지원하는 전류 용량 같은 정보를 포트에 알릴 수 있다. 이 칩도 전원이 필요하다. 아래 그림은 앞 그림과 반대편인 **초기 공급 포트의 리셉터클**에서 본 것이다. 같은 케이블을 뒤집으면 CC1과 CC2가 맡는 일이 서로 바뀐다.

![공급 포트 기준 정방향은 CC1 통신과 CC2 케이블 전원, 뒤집으면 CC2 통신과 CC1 케이블 전원. 두 방향 모두 VBUS가 상대 기기에 전력을 공급한다.](/IFPMIC/figures/pdic-vconn.svg)

공급 포트에서 상대 Sink의 Rd가 보이는 핀이 활성 CC다. 연결 뒤 PD 메시지는 이 선을 오간다. 다른 핀에서 케이블 쪽 종단 **Ra**를 감지하면 공급 포트는 그 핀을 통해 케이블 회로에 **VCONN**을 공급할 수 있다. 두 방향 모두 상대 기기가 전력을 받는 핀은 **VBUS**다. 그림에서 각 선의 끝을 보면 활성 CC는 상대 포트로, VCONN은 케이블 내부로, VBUS는 상대 기기의 전원 입력으로 이어진다. [ST AN5225 · CC 핀 종단과 VCONN](https://www.st.com/resource/en/application_note/an5225-usb-typec-power-delivery-using-stm32-mcus-and-mpus-stmicroelectronics.pdf)

## 여기서 PD 협상으로 넘어간다

이 시점에서 읽을 수 있는 것은 활성 CC 핀, 초기 전력 역할, Type-C 연결에 따른 기본 공급 조건이다. 양쪽이 USB PD를 지원하면 이 활성 CC 경로에서 공급 조건 제시와 요청을 교환할 수 있다. 따라서 **CC2가 활성이고 단말이 Sink**라는 관측만으로 **9 V 계약이 성립했다**고 판단할 수 없다. 다음 관측점은 PD 메시지와 포트의 실제 VBUS 전압이다. [계약 메시지와 VBUS 파형](../../waves/pdic/)

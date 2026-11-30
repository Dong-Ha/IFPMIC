---
title: PDIC · 전력 협상
description: 연결을 확인하고 공급 조건에 합의한다
sidebar:
  order: 5
---

PDIC는 CC 핀에서 USB Type-C 연결을 감지하고 USB Power Delivery 메시지를 주고받는다. 합의한 조건에 따라 전력을 공급하는 선은 VBUS다.

## 기능 관계

![구성 채널(CC)에서는 상대를 감지하고 메시지를 교환한다. 합의된 조건에서 실제 전력을 공급하는 선은 VBUS다.](/IFPMIC/figures/pdic.svg)

그림에서 CC를 따라가면 연결 감지와 협상 블록에 닿는다. 전력이 단말로 들어오는 경로는 VBUS에서 시작한다.

PDIC는 USB Power Delivery 컨트롤러다. CC는 Configuration Channel이다. Source는 전력을 주는 쪽, Sink는 받는 쪽이다. 이 장은 단말이 전력을 받는 방향을 기준으로 한다.

## 연결을 확인하는 핀

Type-C 컨트롤러는 CC1·CC2의 전기적 상태를 읽어 상대 연결과 플러그 방향을 판정한다. 전력 역할과 USB 데이터 역할은 각각 구분해 읽는다. 연결 상태를 알아낸 뒤 양쪽이 PD를 지원하는 경우 활성 CC를 통해 PD 메시지를 주고받을 수 있다.

## 메시지가 전달하는 것

Source가 제공 가능한 전압·전류 조건을 알리면 Sink가 원하는 조건을 요청한다. 요청 수락과 공급 전원 준비 완료는 별개의 상태다. 입문 그림에서는 CC 선으로 교환하는 제어 정보와 VBUS가 공급하는 전력의 역할을 구분한다.

## 포트에서 끝나는 계약

계약은 포트에서 허용되는 공급 조건을 정한다. 실제로 쓰는 입력전류는 시스템 부하와 충전 제어에도 영향을 받는다. 배터리 충전전류는 Charger의 배터리 경로에서 결정된다.

## 제조사 그림에서 찾기

[TUSB320](https://www.ti.com/lit/ds/symlink/tusb320.pdf)은 CC를 통한 연결 감지를 보여 준다. PD 메시지 처리는 [TPS25751](https://www.ti.com/lit/ds/symlink/tps25751.pdf)과 MAX77958에서 확인한다. 아래 그림은 MAX77958의 포트 연결을 읽는 기준이다.

| 교재의 이름 | 원문 표기 |
|---|---|
| 연결 확인·협상에 쓰이는 구성 채널 | CC1 / CC2 |
| USB 전원선 | VBUS |
| Type-C·PD 컨트롤러 | MAX77958 |

[MAX77958 Simplified Block Diagram · 2쪽 열기 ↗](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77958.pdf#page=2)

## 입문 후 이어 읽기

[PDIC 심화 · 연결 방향과 전력 역할](../../deep/typec-attach/)

[PDIC 심화 · 요청 거절과 전원 복구](../../deep/pdic/)

요청과 수락을 주고받은 뒤 포트 전압이 바뀌는 시점은 [계약 메시지와 VBUS](../../waves/pdic/)에서 확인할 수 있다.

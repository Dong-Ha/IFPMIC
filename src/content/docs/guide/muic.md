---
title: MUIC · 액세서리 감지
description: 연결의 단서를 읽고 신호 경로를 고른다
sidebar:
  order: 4
---

Micro-USB 커넥터에 액세서리를 꽂으면 MUIC가 핀의 전기적 특성으로 종류를 판정한다. 이어 내부 스위치가 신호를 어느 단자로 보낼지 정한다.

## 기능 관계

![감지부가 핀의 전기적 특성을 읽고, 판정 결과가 스위치 제어로 전달된다. 선택된 스위치 경로를 통해 신호가 오간다.](/IFPMIC/figures/muic.svg)

먼저 커넥터 핀에서 감지부로 이어지는 선을 본다. 감지부의 판정 결과는 스위치 제어부로 가고, 실제 신호는 스위치가 연결한 경로로 흐른다.

MUIC는 Micro-USB 인터페이스 IC다. ID는 액세서리 식별용 핀, D+와 D−는 USB 신호선이다. 한 핀이 감지와 신호 전달에 함께 쓰일 수 있어 경로에 동작 이름을 붙였다.

## 커넥터의 단서

TSU6721은 ID 핀의 저항 특성을 감지할 수 있다. 별도로 충전 포트 검출 회로는 D+/D−에서 신호를 인가하거나 응답을 읽는다. ID 기반 식별과 BC1.2 검출은 서로 다른 회로의 판단이므로 원문에서 입력 핀을 먼저 찾는다.

## 판정 결과와 스위치

판정 결과는 내부 제어부로 전달된다. 대상 부품이 지원하는 모드에 따라 스위치가 커넥터와 USB·UART·오디오 단자 사이의 경로를 선택한다. 데이터는 연결된 스위치 경로를 지나고, 식별 결과는 상태로 보고된다.

## 그림이 설명하는 범위

MUIC 장의 끝점은 연결 종류와 선택된 신호 경로다. Type-C의 연결 방향과 PD 전력 계약은 PDIC 장에서 해당 컨트롤러를 기준으로 다룬다.

## 제조사 그림에서 찾기

[MAX14526 기능 개요](https://www.analog.com/media/en/technical-documentation/reliability-data/max14526.pdf)와 TSU6721에서 액세서리 감지와 경로 선택을 확인할 수 있다. D+/D− 검출의 세부 절차는 [TSU6721 감지 문서](https://www.ti.com/lit/an/slva665/slva665.pdf)의 해당 제품 동작이다.

| 교재의 이름 | 원문 표기 |
|---|---|
| 액세서리 식별 | Accessory ID Detection |
| 충전 포트 검출 | Charger Detection |
| 신호 스위치 | Switches |
| 커넥터 신호 핀 | DP / DM / ID |

[TSU6721 Block Diagram · 3쪽 열기 ↗](https://www.ti.com/lit/ds/symlink/tsu6721.pdf#page=3)

## 심화로 이어 읽기

[MUIC · 감지에서 경로 해제까지](../../deep/muic/)

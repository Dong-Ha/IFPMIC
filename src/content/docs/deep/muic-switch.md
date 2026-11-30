---
title: MUIC · 자동 선택과 수동 신호 경로
description: 동일한 커넥터 DP와 DM에서 USB 측, UART 측 또는 열림으로 달라지는 스위치 접속표. 각 행은 서로 다른 선택 상태다.
sidebar:
  order: 7
---

커넥터에 꽂힌 액세서리를 그대로 둔 채, 신호선을 단말 안의 다른 단자에 연결할 수 있을까? TSU6721 블록도에는 **종류를 판정하는 검출부**와 **DP/DM을 내부 단자에 연결하는 스위치**가 따로 있다. 앞 장에서 자동 판정이 끝난 시점부터, 이번에는 검출 결과를 고정하고 경로 선택 방식만 바꿔 본다.

![동일한 커넥터 DP와 DM에서 USB 측, UART 측 또는 열림으로 달라지는 스위치 접속표. 각 행은 서로 다른 선택 상태다.](/IFPMIC/figures/muic-switch.svg)

## 자동 모드에서는 판정표가 목적지를 고른다

표준 USB 데이터 포트로 판정된 경우를 따라가자. 자동 모드에서는 제품의 판정표에 따라 커넥터 DP는 내부 USB 단자 DP_HT로, DM은 DM_HT로 연결된다. **Device Type**은 무엇이 꽂혔다고 검출했는지 알려 주고, **스위치 표**는 그 종류에서 칩이 선택하는 내부 경로를 알려 준다. [TSU6721 표 4, 15쪽](https://www.ti.com/lit/ds/symlink/tsu6721.pdf#page=15)

## 수동 모드에서는 각 선의 목적지를 읽는다

TSU6721의 Control 레지스터로 수동 선택을 사용하면 Manual S/W 1의 DP Switching과 DM Switching 필드에서 두 선의 목적지를 각각 지정할 수 있다. USB 쌍을 선택하면 자동 상태와 같은 길이 된다. UART 쌍을 선택하면 DP는 RxD로, DM은 TxD로 이어진다. 여기서 바뀐 것은 칩 안 스위치의 접속이다. 바깥의 USB 기기가 그 순간 UART 장치로 바뀌거나 통신이 성립했다는 뜻은 아니다. [TSU6721 Control, 23쪽](https://www.ti.com/lit/ds/symlink/tsu6721.pdf#page=23) · [Manual S/W 1, 29쪽](https://www.ti.com/lit/ds/symlink/tsu6721.pdf#page=29)

두 신호선 필드에서 모두 Open을 선택하면 케이블이 꽂혀 있어도 DP와 DM은 내부 데이터 단자에서 분리된다. VBUS 연결은 같은 레지스터 안에서도 별도 필드다. 따라서 **DP/DM 열림**, **VBUS 전원 경로**, **액세서리 분리 사건**은 각각 확인한다. 원문 그림에서는 커넥터 핀에서 시작해 스위치를 지나 실제 목적지까지 이어지는지 보면 된다.

## 연결된 스위치에도 왜 저항이 있을까

USB 경로를 선택하면 커넥터 쪽 DP는 칩 안의 스위치를 거쳐 DP_HT에 연결된다. DM은 별도의 스위치를 거쳐 DM_HT에 연결된다. 켜진 스위치 양 끝에서 보이는 저항을 **온저항(ON-state resistance, R_ON)**이라고 한다. 신호선에 전류가 흐르면 이 저항 때문에 스위치 양 끝에 전압차가 생긴다.

![DP와 DP_HT 사이에 켜진 스위치 하나가 있고 DM과 DM_HT 사이에도 하나가 있다. 온저항은 각 경로의 양 끝에서 읽는다.](/IFPMIC/figures/muic-ron.svg)

TSU6721의 USB·UART 스위치 특성표에서 온저항을 찾을 때는 그림의 한 줄을 따라간다. 위쪽 선의 단자 쌍은 **DP와 DP_HT**, 아래쪽 선의 단자 쌍은 **DM과 DM_HT**다. 특성표에서 이 단자 쌍이 적힌 r_ON 행을 찾는다.

해당 행의 시험 조건은 배터리 전압 3.0 V, 시험 전류 −20 mA, 입력전압 0~3.6 V다. 이 조건에서 온저항의 대표값은 6 Ω, 최댓값은 11 Ω이다. 두 값 모두 선택한 신호선 하나에서 커넥터 쪽 단자와 USB 쪽 단자 사이의 저항을 가리킨다. [TSU6721 데이터시트 · USB & UART Switch Electrical Characteristics](https://www.ti.com/lit/ds/symlink/tsu6721.pdf)

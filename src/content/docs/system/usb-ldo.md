---
title: USB 보조 LDO · SAFEOUT 전압이 유지되는 조건
description: CHGIN 입력전압이 충분한 동안 SAFEOUT은 목표 전압을 유지하고, 입출력 여유가 부족해진 뒤에는 출력도 입력을 따라 내려간다.
sidebar:
  order: 7
---

USB 커넥터에 들어온 전압은 어댑터의 공급 조건에 따라 달라질 수 있다. 반면 단말 안 USB 물리 계층 회로(USB PHY)는 정해진 범위의 전원을 필요로 한다. MAX77860의 블록도에서 이 회로로 가는 작은 전원 가지가 **SAFEOUT**이다.

## CHGIN에서 USB PHY까지

블록도 왼쪽의 충전 입력 **CHGIN**에서 출발해 **SAFEOUT LDO**를 거쳐 USB PHY로 가는 선을 따라간다. LDO(Low-Dropout Regulator)는 입력 전압을 낮춰 일정한 출력 전압을 공급하는 선형 레귤레이터다. SAFEOUT은 이 부품의 출력 이름이다. 같은 입력에서 출발해도 SYS나 배터리로 향하는 충전 경로와는 부하가 다르다. 제조사 그림의 ‘4.9 V to USB PHY’에서 4.9 V는 이 장에서 볼 출력 목표다. [MAX77860 간략 블록도, 2쪽](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77860.pdf#page=2)

## 목표 전압과 입출력 여유

LDO는 출력 쪽 전압을 기준값과 비교하고, 입력과 출력 사이의 소자가 얼마나 전류를 통과시킬지 조절한다. 부하가 전류를 더 써서 출력이 내려가려 하면 소자를 더 열어 출력을 목표 근처에 유지한다. 이처럼 **출력에서 읽은 결과로 다시 조절하는 과정**을 피드백이라 한다.

![CHGIN 입력전압이 충분한 동안 SAFEOUT은 목표 전압을 유지하고, 입출력 여유가 부족해진 뒤에는 출력도 입력을 따라 내려간다.](/IFPMIC/figures/usb-ldo.svg)

그림에서는 부하 전류와 출력 설정을 고정하고 입력만 낮췄다. 두 선 사이의 세로 간격은 같은 시각의 **입력전압 − 출력전압**이다. 소자를 충분히 열어도 전류가 통과하려면 작은 전압차가 필요하다. 이 여유가 부족해지면 출력이 목표에서 내려가는데, 이 영역을 **드롭아웃(dropout)**이라 한다. 전기 특성표의 드롭아웃 값은 부하 전류 등 측정 조건과 한 쌍으로 읽는다. [MAX77860 SAFEOUT 전기 특성, 21쪽](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77860.pdf#page=21)

## 출력을 켜는 조건과 전압을 유지하는 조건

MAX77860의 기본 SAFEOUT 설정은 4.9 V다. 데이터시트에는 CHGIN이 3.2 V 이상일 때 충전기 활성 여부와 관계없이 SAFEOUT이 켜진다고 적혀 있다. **3.2 V는 켜지는 조건**이다. 입력이 3.2 V라면 LDO가 켜져 있어도 기본 목표인 4.9 V를 만들어 낼 수 없다. 반대로 CHGIN이 과전압 기준을 넘으면 이 제품은 SAFEOUT을 끈다. 그림은 정상 동작에서 드롭아웃으로 넘어가는 구간만 나타낸다. [MAX77860 SAFEOUT LDO 설명, 50–51쪽](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX77860.pdf#page=50)

원문에서 전압 하나를 읽을 때는 어느 핀에서 재는지 먼저 짚는다. CHGIN은 들어오는 전압, 설정값은 목표, SAFEOUT 핀은 실제 공급 결과다. USB 주변 회로가 받는 전압을 알고 싶다면 마지막 관측점은 SAFEOUT이다.

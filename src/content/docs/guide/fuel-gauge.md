---
title: Fuel Gauge · 잔량 추정
description: 측정한 전류에서 보고할 잔량까지
sidebar:
  order: 3
---

FG는 배터리 단자전압과 셀에 드나드는 전류를 이용해 잔량을 추정한다. 호스트는 그 결과를 잔량 비율(SOC)로 읽는다.

## 기능 관계

![센스 저항의 전압차로 구한 전류를 누적하고 셀 전압 등과 결합해 잔량을 추정한다. 점선은 정보 전달을 뜻한다.](/IFPMIC/figures/fuel-gauge.svg)

점선을 따라가면 FG가 어떤 정보를 받아 잔량을 추정하는지 보인다. 센스 저항 양단의 전압차로 전류를 구하고, 누적한 전류와 셀 전압 등을 함께 사용한다.

연료게이지(Fuel Gauge, FG)는 배터리 잔량을 추정하는 블록이다. SOC는 State of Charge다. 여기서는 충전 방향이 양수이고 방전 방향이 음수다. 실제 제품의 부호는 센스 단자와 데이터시트 정의를 따른다.

## 작은 전압차를 전류로 읽기

배터리 경로에 놓인 센스 저항의 두 단자에는 전류에 비례한 전압차가 생긴다. FG는 그 차이와 저항값으로 전류의 크기와 방향을 얻는다. 셀 단자전압은 별도의 입력이다.

## 누적한 전하량과 잔여 용량

전류를 시간에 따라 누적하면 그동안 배터리에 들어오거나 빠져나간 전하량을 얻는다. 출발 시점의 잔량과 완충 가능 용량이 있어야 이 변화량을 잔량 비율로 연결할 수 있다. 따라서 순간 전류, 누적 전하량(Ah), 추정 SOC(%)에는 서로 다른 이름을 붙인다.

## 호스트에 보고되는 값

MAX17260의 ModelGauge m5는 전류 누적 경로와 전압 기반 추정을 결합한다. 부하·온도 등의 영향을 고려해 추정한 값을 호스트가 읽는다. 단말 화면에 표시되는 퍼센트는 이후의 소프트웨어 처리를 거칠 수 있다.

## 제조사 그림에서 찾기

[MAX17055](https://www.analog.com/media/en/technical-documentation/data-sheets/MAX17055.pdf)와 MAX17260 자료에서 전압·전류 기반 잔량 추정을 확인할 수 있다. [TI Impedance Track](https://www.ti.com/lit/an/slua450/slua450.pdf)은 다른 제품군의 추정 방식이다. 아래 원문은 MAX17260의 알고리즘 관계도다.

| 교재의 이름 | 원문 표기 |
|---|---|
| 센스 저항 | RSENSE |
| 전류 누적 | COULOMB COUNTER INTEGRATOR |
| 추정·보정 | ModelGauge m5 ALGORITHM |

[MAX17260 그림 2 · 19쪽 열기 ↗](https://www.analog.com/media/en/technical-documentation/data-sheets/max17260.pdf#page=19)

## 입문 후 이어 읽기

[FG 심화 · 부하 변화와 잔량 추정](../../deep/fuel-gauge/)

충전과 방전에 따라 전하량이 얼마나 달라지는지는 [전류와 누적 전하량](../../waves/fuel-gauge/)에서 확인할 수 있다.

---
title: PDIC 심화 · 요청 거절과 전원 복구
description: 기존 고정 9 V 계약을 기준으로 Reject와 Hard Reset 뒤의 계약 상태 및 포트 전압을 비교한다.
sidebar:
  order: 4
---

어댑터가 단말에 9 V를 공급하는 동안 단말은 다른 전력 조건을 요청할 수 있다. 이때 **단말이 원하는 조건**, **양쪽이 이미 합의한 조건**, **지금 VBUS에서 측정한 전압**은 각각 다른 정보다. 기존 계약에서 새 요청이 거절되면 어느 조건이 남을까? 같은 계약에서 하드 리셋이 발생하면 VBUS 전압은 어떻게 바뀔까?

## 출발점 · 이미 9 V가 공급되는 포트

어댑터는 전력을 공급하는 **Source**, 단말은 전력을 받는 **Sink**다. 앞서 Source가 공급 가능한 고정 전원 조건들을 알렸고, Sink가 그중 9 V를 요청했다. Source는 **Accept**로 수락하고 전압을 전환한 뒤 **PS_RDY**로 준비 완료를 알렸다. 이제 양쪽에는 명시적 계약(Explicit Contract)이 있고 VBUS도 9 V 근처다.

아래 두 장면은 각각 이 상태에서 시작한다. 케이블은 연결되어 있고 양쪽 전력 역할은 유지된다. 위쪽과 아래쪽은 독립된 흐름이다. Reject 뒤에 반드시 Hard Reset이 이어진다는 뜻으로 읽지 않도록 각각 별도의 시간축에 그렸다.

![위쪽은 새 요청이 거절된 뒤 기존 9 V를 유지하는 포트다. 아래쪽은 기존 9 V 계약이 하드 리셋으로 종료되고 VBUS가 안전 저전압 범위를 거쳐 기본 5 V로 복귀하는 포트다.](/IFPMIC/figures/pdic-contract-recovery.svg)

## 새 요청이 거절되면 · 이전 계약으로 계속 공급

Sink가 다른 고정 전원 조건을 선택해 활성 CC 핀으로 **Request**를 보낸다. 이 메시지를 보내는 쪽은 단말이고, VBUS를 바꾸는 쪽은 어댑터다. 요청을 보낸 것만으로 포트 전압은 바뀌지 않는다.

기존 9 V 계약을 계속 공급할 수 있는 Source가 이번 요청에 **Reject**로 답하면 새 조건은 성립하지 않는다. Sink는 기존 계약이 있는 준비 상태로 돌아가고, VBUS는 원래의 9 V 공급 범위에 머문다. 이 요청에 따른 전압 전환도, 전환 완료를 알리는 PS_RDY도 없다. 같은 Reject라도 **최초 협상 중이어서 기존 계약이 없는 경우**에는 Sink가 공급 조건을 다시 기다리는 상태로 간다. 원문 상태도에서 Reject 화살표 옆의 기존 계약 유무를 함께 읽어야 하는 이유다. [USB PD Rev. 3.0 Version 2.0 + ECNs §8.3.3.3.5 · Sink의 요청과 응답 분기](https://e2e.ti.com/cfs-file/__key/communityserver-discussions-components-files/138/USB_5F00_PD_5F00_R3_5F00_0-V2.0-20190829-_2B00_-ECNs-2020_2D00_02_2D00_07.pdf)

## Hard Reset이 발생하면 · 기본 전원부터 복구

이번에는 9 V 공급 중에 Source가 **Hard Reset**을 보낸 경우다. 이는 활성 CC 핀에 보내는 특수 신호다. 이 신호를 처리하면 기존 명시적 계약이 끝나므로, Sink는 이전에 합의한 9 V를 계속 사용할 수 있다고 가정할 수 없다.

연결이 유지되고 정상적으로 복구될 때 Source는 VBUS 공급을 멈추고 전압을 **vSafe0V**까지 내린 뒤 기본 전원을 다시 켜 **vSafe5V**로 올린다. 두 이름은 각각 안전하게 전원이 내려갔다고 보는 범위와 기본 5 V 공급 범위를 가리킨다. Hard Reset이 관측된 시각과 VBUS가 실제로 낮아진 시각은 구분해서 읽는다.

5 V가 돌아온 시점에는 기본 전원을 쓸 수 있다. 이전 9 V 계약까지 복원된 것은 아니다. 다시 9 V를 공급하려면 Source가 조건을 알리고 Sink가 요청한 뒤, Source가 수락하고 출력을 전환해 PS_RDY를 보내는 과정이 새로 필요하다. 그림은 기본 전원이 돌아오는 시점에서 끝난다. [USB PD Rev. 3.0 Version 2.0 + ECNs §7.1.5 및 §8.3.3.2.11 · 전원 리셋과 기본 상태 복귀](https://e2e.ti.com/cfs-file/__key/communityserver-discussions-components-files/138/USB_5F00_PD_5F00_R3_5F00_0-V2.0-20190829-_2B00_-ECNs-2020_2D00_02_2D00_07.pdf)

## 공급을 끊은 뒤 VBUS에 남은 전하는 어디로 갈까

이번에는 케이블의 **공급 포트**에서 Hard Reset의 전원 복구 구간을 본다. 공급 스위치를 열면 전원에서 커넥터로 이어진 길이 끊어진다. 하지만 커넥터 쪽 커패시터에는 전하가 남아 있어 스위치를 연 순간에도 VBUS에서 전압을 측정할 수 있다. 전하가 빠져나갈 길을 열어 주면 포트 전압이 내려간다.

![공급 스위치가 열린 상태에서도 커넥터 쪽 VBUS는 전압 감시 입력과 방전 가지에 연결되어 있다.](/IFPMIC/figures/pdic-discharge.svg)

STUSB4710에서 **VBUS_EN_SRC**는 공급 스위치를 제어한다. 그림은 외부 방전 회로를 쓰는 구성을 단순화했다. **VBUS_DISCH**가 방전 스위치를 제어하면 커패시터의 전하는 저항을 거쳐 접지로 빠져나간다. 방전전류는 외부 회로에 흐르고, 칩은 **VBUS_SENSE**에서 커넥터 쪽 전압을 확인한다. 이 제품은 VBUS_SENSE를 통한 내부 방전도 지원한다. 앞 절의 복구 순서를 읽을 때에는 공급 중단 시점과 포트 전압이 충분히 낮아진 시점을 각각 짚어 보자. [STUSB4710 데이터시트 · §2.3 핀 설명, §3.6 VBUS power path control](https://www.st.com/resource/en/datasheet/stusb4710.pdf)

## 같은 시각에 무엇을 관측했는가

| 관측 위치 | 읽을 수 있는 내용 |
|---|---|
| 활성 CC 핀의 PD 분석 기록 | Request를 누가 보냈는지, 그 응답이 Reject였는지, 별도로 Hard Reset 신호가 있었는지 읽는다. |
| 단말 쪽 MAX77958의 PD_STATUS0 | PDMsg 값은 컨트롤러가 보고한 사건이다. 0x12는 Reject 수신, 0x16은 Hard Reset 수신, 0x01은 Sink의 PS_RDY 수신이다. Reject의 대상은 직전 요청과 함께 확인한다. |
| 커넥터의 VBUS 전압 | 기존 9 V가 유지됐는지, 공급이 내려갔다가 기본 5 V로 돌아왔는지 읽는다. |

칩의 사건 코드에는 그 순간의 VBUS 측정값이 들어 있지 않다. CC 기록에서는 **무슨 합의가 유효한지**, 전압 기록에서는 **포트가 실제로 어디까지 전환됐는지**를 같은 시간 순서에서 짚으면 된다. 여기서 읽은 9 V와 5 V의 측정 위치는 USB 커넥터다. [MAX77958 데이터시트 · PD_STATUS0와 PDMsg, 54–55쪽](https://www.analog.com/media/en/technical-documentation/data-sheets/max77958.pdf#page=54)

## 직접 충전으로 이어 읽기

[직접 충전·PPS · 배터리 전압과 어댑터 요청](../../system/direct-charge-pps/)

[하드웨어 판정 이어 읽기 · PDIC · 첫 메시지 전의 방향과 역할](../typec-attach/)

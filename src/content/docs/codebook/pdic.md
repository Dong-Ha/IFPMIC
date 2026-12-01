---
title: PDIC 코드북 · 연결 감지에서 전원 준비 완료까지
description: 단말이 고정 전압을 요청한 뒤, 어댑터의 수락과 전원 준비 완료를 서로 다른 상태로 처리하는 과정을 살펴본다.
sidebar:
  label: PDIC · 고정 전원 계약
  order: 4
---

USB-C 어댑터에 연결한 단말이 전력을 받는 역할(**Sink**)을 맡았다고 하자. 정상적으로 고정 전압을 협상할 때 어댑터는 단말의 요청에 두 번에 걸쳐 응답한다. **Accept**는 요청을 수락했다는 뜻이고, **PS_RDY**는 요청한 전원 조건을 준비했다는 뜻이다. 단말이 어댑터의 목록에서 고정 전압 하나를 선택했을 때 이 두 메시지가 코드에서 어떻게 처리되는지 살펴본다. [하드웨어 편 · CC와 전력 역할](/IFPMIC/deep/typec-attach/) · [메시지와 VBUS 파형](/IFPMIC/waves/pdic/)

<figure class="code-figure">
<figcaption>단말에서 본 사건 순서 · 고정 PDO 계약</figcaption>
<dl>
<div><dt>연결 감지</dt><dd>S2MF301의 포트 상태 → 단말의 전력 역할 <strong>Sink</strong></dd></div>
<div><dt>어댑터 → 단말</dt><dd><strong>Source_Capabilities</strong> · 어댑터가 공급할 수 있는 전압과 전류 목록을 보낸다.</dd></div>
<div><dt>단말 → 어댑터</dt><dd><strong>Request</strong> · 목록에서 고른 고정 PDO의 번호와 요청 전류 정보를 보낸다.</dd></div>
<div><dt>어댑터 → 단말</dt><dd><strong>Accept</strong> · 요청 수락 → 정책이 전원 전환을 기다리는 상태로 이동한다.</dd></div>
<div><dt>어댑터 → 단말</dt><dd><strong>PS_RDY</strong> · 전원 준비 완료 → 정책의 다음 상태는 <code>PE_SNK_Ready</code>다.</dd></div>
</dl>
</figure>

## 연결된 역할과 계약 조건은 따로 읽는다

이 장의 경로는 `exynos/device/mx/mx8855/drivers/usb/typec/slsi/` 기준이다. 칩 파일 `s2mf301/s2mf301-usbpd.c` **4247–4272행**의 `s2mf301_check_port_detect()`는 PLUG_MON2에서 역할 판정에 쓰는 상태를 읽고 PLUG_MON1에서 CC1·CC2의 감지값을 꺼낸다. Sink로 판정한 경로의 **4352행**에서 `power_role`에 `PDIC_SINK`를 쓴다. 여기까지 확인한 것은 단말이 전력을 받는 역할이라는 사실이다. [배포 소스 내려받기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

공통 정책 파일 `common/usbpd_policy.c` **1184행**에서 단말은 `MSG_SRC_CAP`를 확인하고 어댑터의 공급 조건을 평가한다. **1208–1261행**에서 평가를 통과하면 요청할 조건을 선택한다. **1297–1306행**에서는 송신 메시지를 `USBPD_Request`로 설정하고 요청 데이터 객체(RDO, Request Data Object) 하나를 채운다. 고정 전압을 요청할 때 RDO에는 어댑터가 제시한 전원 데이터 객체(PDO, Power Data Object)의 번호와 요청 전류가 들어간다. 요청 전압은 그 번호에 해당하는 PDO에서 찾는다.

RDO를 만드는 함수는 `common/usbpd_manager.c` **1790–1831행**에 있다. 선택한 고정 PDO의 번호가 `object_position`으로 들어가는 곳은 **1820행**, 전류를 요청 필드의 단위로 바꾸는 곳은 **1816–1819행**이다. 이 설명은 Samsung 배터리와 Type-C 매니저 알림 옵션을 사용하는 분기에 해당한다. 정책 파일 **1339행**에서 메시지를 송신한다.

## 칩의 알림을 정책의 다음 상태에 연결한다

| 관측 지점 | Accept가 들어왔을 때 | PS_RDY가 들어왔을 때 |
|---|---|---|
| 칩 파일 1307–1314행 | 인터럽트 상태 0의 수락 비트를 `MSG_ACCEPT`로 옮긴다. | 인터럽트 상태 1의 준비 완료 비트를 `MSG_PSRDY`로 옮긴다. |
| 정책 파일 1385–1389행, 1453행 | 선택 상태에서 `PE_SNK_Transition_Sink`로 이동한다. | 전환 대기 상태에서 `PE_SNK_Ready`를 다음 상태로 선택한다. |

칩 드라이버와 정책 코드는 **상태 플래그**로 이어진다. 칩 파일 **1388–1389행**에서 드라이버는 인터럽트에서 읽은 비트를 `status_reg`에 보관한다. **1186–1216행**의 `s2mf301_get_status()`는 요청한 플래그가 설정돼 있으면 그 비트를 지우고 1을 반환한다. 정책 파일 **66행**의 `CHECK_MSG_BREAK`와 **1453행**을 함께 보면 정책이 PS_RDY 플래그를 확인한 뒤 대기를 끝내는 지점을 찾을 수 있다.

PS_RDY 수신은 어댑터가 CC 선으로 준비 완료를 알렸다는 뜻이다. 그 순간의 전압을 확인하려면 커넥터의 **VBUS와 GND 사이**를 측정한다. 셀에 실제로 흐른 충전전류는 **BAT 경로**에서 측정한다.

**심화 읽기** · [Accept를 받은 뒤 PS_RDY가 오지 않으면?](/IFPMIC/codebook/pdic-timeout/)

**IP를 연결해서 읽기** · [고정 PDO로 입력전류와 충전전류를 정하는 과정](/IFPMIC/codebook/pd-charge-policy/)

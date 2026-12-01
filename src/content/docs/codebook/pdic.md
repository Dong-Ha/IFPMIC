---
title: PDIC 코드북 · 연결 감지에서 전원 준비 완료까지
description: 단말이 Sink로서 고정 PDO를 요청할 때 S2MF301 칩 드라이버의 상태 비트와 USB PD 정책의 상태 전이를 연결한다.
sidebar:
  label: PDIC · 고정 전원 계약
  order: 4
---

USB-C 어댑터를 꽂으면 단말은 전력을 받는 쪽인 **Sink**로 연결될 수 있다. 여기서부터 새 전원 조건을 쓸 준비가 되기까지는 시간이 더 걸린다. 어댑터가 공급 가능한 조건을 알려 주고, 단말이 그중 고정 전압 조건 하나를 요청하면, 어댑터는 요청을 수락한 뒤 전원 준비가 끝났음을 따로 알린다. 이번에는 이 정상 계약 한 건을 따라간다. [하드웨어 편 · CC와 전력 역할](/IFPMIC/deep/typec-attach/) · [메시지와 VBUS 파형](/IFPMIC/waves/pdic/)

<figure class="code-figure">
<figcaption>단말에서 본 사건 순서 · 고정 PDO 계약</figcaption>
<dl>
<div><dt>연결 감지</dt><dd>S2MF301의 포트 상태 → 단말의 전력 역할 <strong>Sink</strong></dd></div>
<div><dt>어댑터 → 단말</dt><dd><strong>Source_Capabilities</strong> · 공급 가능한 조건 목록을 받는다.</dd></div>
<div><dt>단말 → 어댑터</dt><dd><strong>Request</strong> · 목록에서 고른 고정 PDO의 번호와 요청 전류 정보를 보낸다.</dd></div>
<div><dt>어댑터 → 단말</dt><dd><strong>Accept</strong> · 요청 수락 → 정책이 전원 전환을 기다리는 상태로 이동한다.</dd></div>
<div><dt>어댑터 → 단말</dt><dd><strong>PS_RDY</strong> · 전원 준비 완료 → 정책의 다음 상태는 <code>PE_SNK_Ready</code>다.</dd></div>
</dl>
</figure>

## 연결된 역할과 계약 조건은 따로 읽는다

이 장의 경로는 `exynos/device/mx/mx8855/drivers/usb/typec/slsi/` 기준이다. 칩 파일 `s2mf301/s2mf301-usbpd.c` **4247–4272행**의 `s2mf301_check_port_detect()`는 PLUG_MON2에서 역할 판정에 쓰는 상태를 읽고 PLUG_MON1에서 CC1·CC2의 감지값을 꺼낸다. Sink로 판정한 경로의 **4352행**에서 `power_role`에 `PDIC_SINK`를 쓴다. 여기까지 확인한 것은 단말이 전력을 받는 역할이라는 사실이다. [배포 소스 내려받기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

계약은 공통 정책 파일 `common/usbpd_policy.c`에서 이어 읽는다. **1184행**의 `MSG_SRC_CAP`가 어댑터의 공급 조건을 평가하는 상태로 이어지고, **1208–1261행**에서 조건 평가를 통과하면 선택 단계로 이동한다. **1297–1306행**은 송신 메시지 종류를 `USBPD_Request`로 설정하고 요청 데이터 한 개를 채우는 곳이다. 이 데이터는 RDO(Request Data Object)다. 고정 PDO(Power Data Object)의 경우 RDO는 어댑터가 제시한 목록의 항목 번호와 요청 전류를 담는다. 번호가 어느 전압을 뜻하는지는 앞서 받은 목록에서 결정된다.

요청을 만드는 함수는 `common/usbpd_manager.c` **1790–1831행**에 있다. 선택한 고정 PDO의 번호가 `object_position`으로 들어가는 곳은 **1820행**, 전류를 요청 필드의 단위로 바꾸는 곳은 **1816–1819행**이다. 이 경로는 Samsung 배터리와 Type-C manager notifier 옵션을 쓰는 분기다. 정책 파일 **1339행**에서 메시지를 송신한다.

## 칩의 알림을 정책의 다음 상태에 연결한다

| 관측 지점 | Accept가 들어왔을 때 | PS_RDY가 들어왔을 때 |
|---|---|---|
| 칩 파일 1307–1314행 | 인터럽트 상태 0의 수락 비트를 `MSG_ACCEPT`로 옮긴다. | 인터럽트 상태 1의 준비 완료 비트를 `MSG_PSRDY`로 옮긴다. |
| 정책 파일 1385–1389행, 1453행 | 선택 상태에서 `PE_SNK_Transition_Sink`로 이동한다. | 전환 대기 상태에서 `PE_SNK_Ready`를 다음 상태로 선택한다. |

이 표의 두 행 사이에는 **사건을 보관하는 곳**이 있다. 칩 파일 **1388–1389행**에서 이번에 읽은 비트를 드라이버의 `status_reg`에 합친다. **1186–1216행**의 `s2mf301_get_status()`는 요청한 플래그가 있으면 읽고 지운다. 정책 파일 **66행**의 `CHECK_MSG_BREAK`와 **1453행**을 함께 보면, 상위 정책이 PS_RDY 사건을 소비해 대기를 끝내는 지점을 찾을 수 있다.

**측정할 위치도 다르다.** PS_RDY는 어댑터가 CC 선으로 보낸 프로토콜 메시지다. 그 순간의 포트 전압은 커넥터의 **VBUS와 GND 사이**, 셀에 흐르는 충전전류는 **BAT 경로**에서 관측한다. 정책이 Ready에 도달한 줄만으로 이 두 실측값을 정할 수는 없다.

**심화 읽기** · [Accept를 받은 뒤 PS_RDY가 오지 않으면?](/IFPMIC/codebook/pdic-timeout/)

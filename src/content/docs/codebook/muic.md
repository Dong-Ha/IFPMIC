---
title: MUIC 코드북 · PC에 꽂으면 USB 경로는 누가 여는가
description: PC의 일반 USB 포트에 연결한 장면에서 BC1.2 판정 결과가 S2MF301의 데이터 스위치 설정으로 이어지는 경로를 읽는다.
sidebar:
  label: MUIC · PC 연결과 스위치
  order: 3
---

단말을 데이터 통신이 가능한 케이블로 PC의 일반 USB 포트에 꽂았다. 이 장의 PC 포트는 BC1.2의 **SDP(Standard Downstream Port)**다. 단말 안에서는 두 가지 일이 일어난다. MUIC가 검출 결과를 읽어 상대를 USB 장치 종류로 분류하고, 그 결과를 받은 코드가 D+·D− 신호선을 USB 경로에 연결한다. 포트를 알아낸 줄과 신호선을 연결한 줄은 서로 다른 파일을 거쳐 이어진다. [하드웨어 편 · MUIC 신호 스위치](/IFPMIC/deep/muic-switch/)

<figure class="code-figure">
<figcaption>PC 연결 시 검출 결과가 스위치 선택으로 이어지는 과정</figcaption>
<dl>
<div><dt>칩 → 드라이버</dt><dd>포트 검출 결과 <code>DEVICE_TYP1</code>과 VBUS 상태 읽기</dd></div>
<div><dt>드라이버의 판정</dt><dd><code>USBCHG_MASK</code> 분기 + VBUS 있음 → <strong>ATTACHED_DEV_USB_MUIC</strong></dd></div>
<div><dt>공통 계층의 요청</dt><dd>새 연결 종류가 USB → USB 경로 선택 → 칩의 <code>set_switch_to_usb</code> 호출</dd></div>
<div><dt>드라이버 → 칩</dt><dd><code>MANUAL_SW_CTRL</code>의 스위치 필드에 USB 경로 반영 → D+·D−를 USB 쪽으로 연결</dd></div>
</dl>
</figure>

## 포트 종류가 결정되는 줄

제품 기준 디렉터리 아래 `drivers/muic/slsi/s2mf301/s2mf301-muic.c`를 연다. 연결 인터럽트 처리 함수 `s2mf301_muic_attach_isr()`는 **1661행**에서 검출 정보를 읽는다. 실제 읽기는 **692–703행**에 있다. 칩의 `DEVICE_TYP1` 레지스터를 구조체의 `reg[DEVICE_TYPE1]`에 보관하고 VBUS 상태도 저장한다. 여기서 VBUS는 커넥터 전원선에 전압이 감지됐는지 알려준다. [배포 소스 내려받기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

**1673행**에서 부르는 `s2mf301_muic_detect_dev_bc1p2()`의 **1360–1367행**을 보면, USB 검출 패턴이고 VBUS가 있을 때 `new_dev`에 `ATTACHED_DEV_USB_MUIC`를 넣는다. 바로 옆 **1369–1376행**은 충전 전용 포트인 DCP(Dedicated Charging Port)의 비교 지점이다. 여기서는 DCP 표시를 세우고 `ATTACHED_DEV_TA_MUIC`로 분류한다. VBUS가 두 경우 모두 감지되므로 전원선의 상태 하나만으로 연결 종류가 결정되지는 않는다.

## 판정에서 스위치까지 파일을 건너간다

1. **검출 완료.** 칩 파일 **1663–1683행**에서 이미 연결됐거나 물이 감지된 경우는 건너뛴다. 검출이 완료되면 **1589–1596행**에서 새 종류가 알려진 값이고 이전 연결 종류와 다를 때 공통 계층의 `muic_platform_handle_attach()`를 호출한다.
2. **USB 경로 선택.** `drivers/muic/slsi/platform/muic_platform_layer.c` **521–526행**에서 USB 장치 분기가 `muic_platform_switch_usb_path()`를 부른다. **148–161행**은 설정된 USB 경로가 AP 또는 CP 쪽일 때 다음 단계로 넘긴다. **107–115행**에서 보이는 `set_switch_to_usb`는 칩별로 등록하는 함수 포인터다. DCP로 분류한 경우에는 **545–553행**의 충전기 분기를 탄다.
3. **칩의 스위치 설정.** 다시 칩 파일 **2260행**으로 돌아가면 함수 포인터의 구현이 `s2mf301_ops_com_to_usb()`임을 확인할 수 있다. **885–893행**에서 USB 경로를 요청하고, **510–556행**에서 기존 레지스터의 나머지 비트를 보존하면서 스위치 필드를 USB 값으로 만든다. 일반 경로에서 기존 값과 달라지면 레지스터를 쓴 뒤 다시 읽는다.

따라서 로그의 `USB DETECTED`가 가리키는 위치는 첫 번째 판정이다. 신호선을 연결하는 동작을 찾으려면 그 뒤의 공통 계층과 칩 콜백을 거쳐 `MANUAL_SW_CTRL`까지 읽어야 한다.

**심화 읽기** · [PC에서 케이블을 뽑으면 USB 신호선은 어떻게 될까?](/IFPMIC/codebook/muic-detach/)

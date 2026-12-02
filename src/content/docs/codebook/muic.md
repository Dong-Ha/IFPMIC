---
title: MUIC 코드북 · PC에 연결하면 누가 USB 데이터 경로를 선택할까?
description: PC의 일반 USB 포트에 연결한 장면에서 BC1.2 판정 결과가 S2MF301의 데이터 스위치 설정으로 이어지는 경로를 읽는다.
sidebar:
  label: MUIC · PC 연결과 스위치
  order: 3
---

데이터 통신을 지원하는 케이블로 단말을 PC의 일반 USB 포트에 연결했다. 여기서는 USB 배터리 충전 규격(BC1.2)의 **표준 다운스트림 포트**(SDP, Standard Downstream Port)를 다룬다. 단말은 어떤 포트에 연결됐는지 먼저 판정한 뒤, D+와 D− 두 신호선을 USB 데이터 경로로 연결한다. 포트 종류를 기록하는 변수와 신호선을 연결하는 레지스터를 차례로 찾아보자. [하드웨어 편 · MUIC 신호 스위치](/IFPMIC/deep/muic-switch/)

<figure class="code-figure">
<figcaption>PC 연결 시 검출 결과가 스위치 선택으로 이어지는 과정</figcaption>
<dl>
<div><dt>칩 → 드라이버</dt><dd>포트 검출 레지스터 <code>DEVICE_TYP1</code>의 값과 VBUS 전압 감지 여부를 읽는다.</dd></div>
<div><dt>드라이버의 판정</dt><dd><code>USBCHG_MASK</code> 분기에서 VBUS 전압 감지 → <strong>ATTACHED_DEV_USB_MUIC</strong></dd></div>
<div><dt>공통 계층의 요청</dt><dd>USB 연결로 판정 → 공통 계층이 칩별 콜백 <code>set_switch_to_usb</code>를 호출</dd></div>
<div><dt>드라이버 → 칩</dt><dd><code>MANUAL_SW_CTRL</code>의 스위치 필드에 USB 경로 반영 → D+·D−를 USB 쪽으로 연결</dd></div>
</dl>
</figure>

## 포트 종류가 결정되는 줄

제품 디렉터리의 `drivers/muic/slsi/s2mf301/s2mf301-muic.c`를 연다. 연결 인터럽트 처리 함수 `s2mf301_muic_attach_isr()`는 **1661행**에서 검출 정보를 요청한다. **692–703행**에서 드라이버는 칩의 `DEVICE_TYP1` 레지스터를 읽어 그 값을 `reg[DEVICE_TYPE1]`에 보관한다. 커넥터 전원선(VBUS)에 전압이 감지됐는지도 함께 저장한다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

**1673행**에서 호출하는 `s2mf301_muic_detect_dev_bc1p2()`를 보자. **1360–1367행**에서 검출값이 USB 패턴과 일치하고 VBUS 전압이 감지되면 `new_dev`에 `ATTACHED_DEV_USB_MUIC`를 저장한다. 충전 전용 포트(DCP, Dedicated Charging Port)도 VBUS 전압이 감지된다. 다만 **1369–1376행**은 DCP 검출 패턴을 확인한 뒤 `is_dcp_charger`를 설정하고 `ATTACHED_DEV_TA_MUIC`를 저장한다.

## 판정에서 스위치까지 파일을 건너간다

1. **검출 결과 전달.** 칩 파일 **1663–1683행**에서 기존 연결이 남아 있거나 물이 감지되면 이번 연결 처리를 건너뛴다. **1589–1596행**에서는 새로 판정한 종류가 유효하고 이전 종류와 다를 때 공통 계층의 `muic_platform_handle_attach()`를 호출한다.
2. **USB 경로 선택.** `drivers/muic/slsi/platform/muic_platform_layer.c` **521–526행**은 USB로 판정한 경우 `muic_platform_switch_usb_path()`를 호출한다. **148–161행**에서 USB 경로가 AP 또는 CP 쪽으로 설정돼 있으면 **107–115행**의 칩별 콜백 `set_switch_to_usb`로 이어진다. DCP는 **545–553행**의 충전기 분기로 들어간다.
3. **스위치 설정.** 칩 파일 **2260행**에서 이 콜백에 등록한 함수가 `s2mf301_ops_com_to_usb()`임을 확인한다. **885–893행**에서 USB 경로를 요청하고, **510–556행**에서 기존 레지스터의 나머지 비트를 보존하면서 스위치 필드를 USB 값으로 만든다. 일반 경로에서 기존 값과 달라지면 레지스터를 쓴 뒤 다시 읽는다.

`USB DETECTED` 로그는 **포트 종류를 판정한 시점**에 찍힌다. 이후 데이터 경로까지 선택했는지 확인하려면 공통 계층의 USB 분기, 칩 콜백, `MANUAL_SW_CTRL`의 스위치 필드를 순서대로 본다.

**심화 읽기** · [PC에서 케이블을 뽑으면 USB 신호선은 어떻게 될까?](/IFPMIC/codebook/muic-detach/)

**IP를 연결해서 읽기** · [PC 연결 판정이 배터리의 충전 정책에 도달하는 과정](/IFPMIC/codebook/pc-charge-policy/)

[실험실 · PC 연결과 분리를 한 단계씩 관찰하기](/IFPMIC/lab/muic/)

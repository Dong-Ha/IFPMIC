---
title: Charger 코드북 · 두 전류는 각각 어느 레지스터에 설정할까?
description: a56x 유선 충전 경로에서 입력전류 상한과 충전전류 목표가 각기 다른 S2MF301 레지스터에 기록되는 과정을 따라간다.
sidebar:
  label: Charger · 전류 설정
  order: 2
---

유선 충전 중 배터리 드라이버는 메인 충전기에 두 값을 요청한다. **입력전류 상한**은 어댑터의 VBUS에서 단말이 끌어올 수 있는 전류를 제한한다. **충전전류 목표**는 배터리로 보낼 전류를 정한다. 둘 다 이 드라이버에서는 mA로 전달한다. 이미 결정된 두 값이 어느 함수를 거쳐 어느 레지스터에 기록되는지 따라가 보자. [하드웨어 편 · 입력과 배터리 경로](/IFPMIC/guide/charger/)

<figure class="code-figure">
<figcaption>sec_battery가 보낸 두 요청의 목적지 · 일반 설정 경로</figcaption>
<dl>
<div><dt>장치 찾기</dt><dd><code>battery</code> → <code>sec-direct-charger</code> → 메인 충전기 <code>s2mf301-charger</code></dd></div>
<div><dt>VBUS 입력 쪽</dt><dd>입력전류 상한 → <code>INPUT_CURRENT_LIMIT</code> → <strong>CHG_CTRL2</strong>의 입력전류 필드</dd></div>
<div><dt>BAT 충전 쪽</dt><dd>충전전류 목표 → <code>CONSTANT_CHARGE_CURRENT</code> → <strong>CHG_CTRL12</strong>의 고속충전 전류 필드</dd></div>
</dl>
</figure>

## 요청이 어느 충전기로 가는지 확인한다

보드 파일 `exynos/device/mx/mx8855/arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso`에서 이름 두 개를 차례로 찾는다. **4812행**에서 배터리가 요청을 보낼 장치는 `sec-direct-charger`다. **4774–4776행**에서 이 장치가 메인 충전기로 지정한 이름은 `s2mf301-charger`다. 아래 파일 경로는 제품 디렉터리 `exynos/device/mx/mx8855/`를 기준으로 한다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

| 파일 | 입력전류 상한을 전달하는 곳 | 충전전류 목표를 전달하는 곳 |
|---|---|---|
| `drivers/battery/common/sec_battery.c` | 741–752행. `set_input_current()`가 요청값을 `value.intval`에 넣어 지정된 충전기에 전달한다. | 698–709행. `set_charging_current()`의 유선 분기가 `CONSTANT_CHARGE_CURRENT` 속성을 쓴다. |
| `drivers/battery/common/sec_direct_charger.c` | 1066–1069행에서 분기하고 681–692행에서 같은 속성과 값을 메인 충전기로 보낸다. | 1070–1073행에서 분기하고 711–716행에서 메인 충전기로 전달한다. 이 전달 코드는 `CONFIG_IFPMIC_LIMITER`가 정의되지 않을 때 포함된다. |
| `drivers/battery/charger/s2mf301_charger/s2mf301_charger.c` | 919–926행. `s2mf301_set_input_current_limit()` 호출 | 927–931행. `s2mf301_set_fast_charging_current()` 호출 |

## mA가 레지스터 필드 값으로 바뀐다

Charger 파일 **272–280행**에서 입력전류 요청이 100 mA를 초과하고 3000 mA 이하이면 필드값은 `(요청값 - 25) / 25`다. **415–423행**에서 충전전류 요청이 100 mA를 초과하고 3500 mA 이하이면 필드값은 `요청값 / 50 - 1`이다. 정수 나눗셈이므로 단계 사이의 값은 낮은 쪽으로 맞춰진다. 각 범위를 벗어나면 코드에 지정된 하한값이나 상한값을 사용한다.

두 설정에 **1000 mA**를 요청하면 입력전류 필드값은 39(`0x27`), 충전전류 필드값은 19(`0x13`)가 된다. 각 함수는 필드값을 해당 비트 위치로 옮겨 마스크와 함께 `s2mf301_update_reg()`에 넘긴다. 입력전류 상한을 쓰는 곳은 **279–280행의 CHG_CTRL2**, 충전전류 목표를 쓰는 곳은 **422–423행의 CHG_CTRL12**다. 실제 전류를 확인하려면 각각 VBUS 입력과 배터리 충전 경로에서 측정한 값을 본다.

**심화 읽기** · [어댑터를 연결하면 두 전류는 누가 결정할까?](/IFPMIC/codebook/charger-vote/) · [IVR 이후의 입력전류 상한](/IFPMIC/codebook/charger-ivr/)

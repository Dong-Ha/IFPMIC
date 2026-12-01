---
title: Charger 코드북 · 두 전류를 어디에 쓰는가
description: a56x 유선 충전 경로에서 입력전류 상한과 충전전류 목표가 각기 다른 S2MF301 레지스터에 기록되는 과정을 따라간다.
sidebar:
  label: Charger · 전류 설정
  order: 2
---

어댑터에서 단말로 들어오는 전류에는 **입력전류 상한**이 있고, 배터리로 보내려는 전류에는 **충전전류 목표**가 있다. 앞쪽은 VBUS 입력에, 뒤쪽은 배터리 충전 경로에 걸리는 설정이다. 둘 다 mA로 요청하지만 같은 값을 같은 함수에 쓰지 않는다. 여기서는 유선 충전 중 두 값이 이미 결정되어 메인 충전기로 전달되는 시점부터 읽는다. [하드웨어 편 · 입력과 배터리 경로](/IFPMIC/guide/charger/)

<figure class="code-figure">
<figcaption>sec_battery가 보낸 두 요청의 목적지 · 일반 설정 경로</figcaption>
<dl>
<div><dt>장치 찾기</dt><dd><code>battery</code> → <code>sec-direct-charger</code> → 메인 충전기 <code>s2mf301-charger</code></dd></div>
<div><dt>VBUS 입력 쪽</dt><dd>입력전류 상한 → <code>INPUT_CURRENT_LIMIT</code> → <strong>CHG_CTRL2</strong>의 입력전류 필드</dd></div>
<div><dt>BAT 충전 쪽</dt><dd>충전전류 목표 → <code>CONSTANT_CHARGE_CURRENT</code> → <strong>CHG_CTRL12</strong>의 고속충전 전류 필드</dd></div>
</dl>
</figure>

## 요청이 어느 충전기로 가는지 확인한다

`exynos/device/mx/mx8855/` 아래에서 다음 파일들을 연다. a56x EUR open r02의 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` **4812행**에는 배터리가 사용할 충전기 이름이 `sec-direct-charger`로 적혀 있다. 같은 파일 **4774–4776행**을 보면 이 장치의 메인 충전기가 `s2mf301-charger`다. 첫 이름을 보고 곧바로 직접 충전 IC의 레지스터를 찾기 시작하면 두 번째 연결을 놓치게 된다. [배포 소스 내려받기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

| 파일 | 입력전류 상한을 전달하는 곳 | 충전전류 목표를 전달하는 곳 |
|---|---|---|
| `drivers/battery/common/sec_battery.c` | 741–752행. `set_input_current()`가 요청값을 `value.intval`에 넣어 지정된 충전기에 전달한다. | 698–709행. `set_charging_current()`의 유선 분기가 `CONSTANT_CHARGE_CURRENT` 속성을 쓴다. |
| `drivers/battery/common/sec_direct_charger.c` | 1066–1069행에서 분기하고 681–692행에서 같은 속성과 값을 메인 충전기로 보낸다. | 1070–1073행에서 분기하고 711–716행에서 메인 충전기로 전달한다. 이 전달 코드는 `CONFIG_IFPMIC_LIMITER`가 정의되지 않을 때 포함된다. |
| `drivers/battery/charger/s2mf301_charger/s2mf301_charger.c` | 919–926행. `s2mf301_set_input_current_limit()` 호출 | 927–931행. `s2mf301_set_fast_charging_current()` 호출 |

## mA가 레지스터 필드 값으로 바뀐다

마지막 파일 **272–280행**을 보자. 입력전류 상한이 100 mA 초과, 3000 mA 이하이면 `(요청값 - 25) / 25`를 계산한다. **415–423행**의 충전전류 목표는 100 mA 초과, 3500 mA 이하에서 `요청값 / 50 - 1`을 사용한다. 정수 나눗셈이므로 중간값은 더 낮은 단계로 내려간다. 각 범위 밖의 요청에는 같은 식을 계속 적용하지 않고 코드에 지정된 양 끝 값을 쓴다.

두 경로에 각각 **1000 mA**를 대입해 보면 차이가 드러난다. 입력전류 필드 값은 39(`0x27`), 충전전류 필드 값은 19(`0x13`)다. 두 설정 함수는 이 값을 지정된 비트 위치로 옮기고 마스크와 함께 `s2mf301_update_reg()`에 전달한다. 소스에서 볼 마지막 줄은 각각 **279–280행의 CHG_CTRL2**, **422–423행의 CHG_CTRL12**다. 이 숫자는 요청한 설정을 뜻한다. 해당 시점에 실제로 흐른 전류는 측정값에서 확인한다.

**심화 읽기** · [어댑터를 연결하면 두 전류는 누가 결정할까?](/IFPMIC/codebook/charger-vote/) · [IVR 이후의 입력전류 상한](/IFPMIC/codebook/charger-ivr/)

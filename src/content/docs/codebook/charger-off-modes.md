---
title: 충전을 끄면 어댑터 전원도 끊길까?
description: 완충과 온도 보호에서 나온 두 중지 요청을 비교하고, S2MF301이 벅 변환기를 계속 쓸지 끌지 결정하는 분기를 찾는다.
---

어댑터를 꽂아 둔 채 2차 충전까지 마치면 배터리 드라이버는 일반적으로 `CHARGING_OFF`를 요청한다. 온도 보호 중에는 `BUCK_OFF`를 요청하는 경우도 있다. **둘 다 배터리 충전을 멈추지만, 어댑터 입력을 시스템용 전압으로 낮추는 벅 변환기를 계속 쓸지는 다르다.** a56x EUR open r02에서 공장 모드와 OTG가 꺼져 있고 S2MF301 메인 충전기를 쓰는 경우를 따라가자. [완충 후의 중지 요청](/IFPMIC/codebook/full-charge/) · [온도 조건이 제안하는 모드](/IFPMIC/codebook/charge-temperature/)

![어댑터가 꽂힌 두 상태. CHARGING_OFF에서는 벅을 유지하고 충전을 끈다. BUCK_OFF에서는 벅도 끄고 배터리 전원 모드를 선택한다.](/IFPMIC/figures/charger-off-modes.svg)

그림에서 먼저 볼 곳은 가운데 벅 변환기다. 위쪽은 어댑터 입력으로 시스템에 전력을 공급할 수 있는 설정이고, 아래쪽은 드라이버가 배터리 전원 모드를 선택한 설정이다. 그림의 화살표는 모드가 허용하는 경로를 나타낸다. 단자에 걸린 실제 VBUS 전압이나 그 순간 배터리에 흐른 전류는 각각 측정해야 알 수 있다.

## 배터리가 결정한 모드는 어디로 가는가?

아래 파일 경로는 배포본의 `exynos/device/mx/mx8855/` 기준이다. `drivers/battery/common/sec_battery.c` 10373–10374행은 충전 모드 결정 결과를 받을 콜백으로 `sec_bat_set_charge()`를 등록한다. 이 함수는 결정된 모드를 `battery->charger_mode`에 저장하고, 보드가 지정한 충전기의 `POWER_SUPPLY_EXT_PROP_CHARGING_ENABLED` 속성으로 보낸다(1489–1513행, 1558–1563행). 이름에 `ENABLED`가 들어가지만 여기서 전달하는 값은 여러 상태를 구별하는 **모드 번호**다. [배포 소스 열기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

r02에서 이 요청을 먼저 받는 장치는 `sec-direct-charger`다. `drivers/battery/common/sec_direct_charger.c`의 속성 처리 함수가 `sec_direct_chg_set_charge()`를 호출하고(1175–1177행), 이 함수가 충전 경로를 선택한다(650–669행). 일반 스위칭 충전 경로에서는 `sec_direct_chg_set_switching_charge()`가 두 중지 모드의 번호를 그대로 메인 충전기 `s2mf301-charger`에 전달한다(641행, 127–144행). [보드 파일에서 두 장치 이름 찾기](/IFPMIC/codebook/charger/)

## 두 중지 요청은 어디서 갈라지는가?

`drivers/battery/charger/s2mf301_charger/s2mf301_charger.c`에서 `POWER_SUPPLY_EXT_PROP_CHARGING_ENABLED` 분기를 연다(1315–1337행). `charger->is_charging`은 두 경우 모두 거짓이다. 분기를 가르는 값은 함수 진입 때 `ENABLE`로 초기화한 지역 변수 `buck_state`다(889행).

| 배터리 정책이 보낸 모드 | 칩 드라이버가 선택한 동작 | 설정할 칩 모드 |
|---|---|---|
| `CHARGING_OFF` | `buck_state`를 유지한다. `s2mf301_enable_charger_switch()`가 거짓인 `is_charging`을 받아 충전만 끈다(358–387행). | `BUCK_ONLY_MODE` |
| `BUCK_OFF` | `buck_state`를 `DISABLE`로 바꾼다. `s2mf301_set_buck()`의 비활성화 분기가 벅을 끈다(390–403행). | `BAT_ONLY_MODE` |

마지막으로 같은 파일의 `s2mf301_set_regmode()`를 본다. 75–87행은 CHG_CTRL0를 읽고 `REG_MODE_MASK`가 가리키는 비트에 선택한 모드 값을 넣는다. 이어 쓰기를 요청하고 레지스터를 다시 읽어 로그에 남긴다. 따라서 `turn off charger`는 드라이버가 밟은 분기를, 다시 읽은 CHG_CTRL0의 모드 비트는 칩에서 읽혀 온 설정을 확인할 때 쓴다. [어댑터와 배터리의 전력 경로](/IFPMIC/system/power-path-otg/) · [다음 장 · 과열 시 상태 보고](/IFPMIC/codebook/overheat-report/)

[코드북 · 충전 타이머와 워치독](/IFPMIC/codebook/charger-timers/)

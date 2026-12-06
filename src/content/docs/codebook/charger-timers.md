---
title: 충전 타이머와 워치독은 각각 무엇을 멈추나?
description: a56x에서 충전 IC의 단계별 타이머, 워치독, 배터리 소프트웨어의 안전 타이머를 로그와 코드로 구분한다.
---

충전이 중간에 멈췄다면 먼저 어느 타이머의 로그인지 확인한다. S2MF301은 충전 단계별 타이머와 워치독을 설정한다. 배터리 드라이버는 별도의 안전 타이머를 계산하고, 남은 시간이 0이 되면 충전 중지를 요청하는 분기로 들어간다.

이 장은 SM-A556B 배포본의 a56x EUR open r02에서 일반 유선 충전 경로를 읽는다. 제품 디렉터리 `exynos/device/mx/mx8855/`에서 `drivers/battery/charger/s2mf301_charger/s2mf301_charger.c`와 `drivers/battery/common/sec_battery.c`를 연다. [배포본 찾기](/IFPMIC/codebook/fuel-gauge/#소스-열기)

## 충전 IC의 단계별 만료는 상태 레지스터에서 확인한다

S2MF301 드라이버는 초기 설정에서 마무리 충전(top-off) 타이머의 90분 설정을 `CHG_CTRL20`에 쓴다(497–499행). 충전 스위치를 켤 때는 같은 레지스터의 다른 필드에 16시간에 해당하는 급속 충전 타이머 설정을 쓴다(371–379행). 두 수치는 드라이버가 쓰는 설정이다.

초기 충전, 급속·정전압(CV) 충전, 마무리 충전의 타이머 오류 IRQ는 공통 처리 함수인 `s2mf301_event_isr()`에 연결된다(1916–1940행). 이 함수가 내보내는 `[IRQ] ... STATUS0~7` 로그에서 네 번째 바이트인 `STATUS3`를 골라 헤더의 오류 비트와 대조한다. 마무리 타이머 오류를 찾는다면 `TOPOFF_TIMER_FAULT_STATUS_MASK`를 확인한다(`s2mf301_charger.h` 210–211행).

## 워치독은 Charger 상태 조회에서도 갱신된다

워치독은 호스트가 주기적으로 갱신하는 타이머다. S2MF301 초기 설정은 `CHG_CTRL18`에서 80초에 해당하는 값을 선택한다(501–503행). Charger의 `HEALTH` 조회는 드라이버가 충전 중으로 관리할 때 `s2mf301_wdt_clear()`를 호출한다. 이 함수는 워치독 갱신 비트를 쓴 뒤 `STATUS3`를 읽는다. 워치독 오류가 남아 있고 충전 중이면 Charger 스위치를 끈 뒤 다시 켜는 함수를 차례로 호출한다(600–626행, 813–815행).

공통 IRQ 처리에는 별도의 경로가 있다. `STATUS3`에 **워치독 타이머 오류 또는 입력 과전류(OCP)**가 있으면 `usbpd-manager`에 재설정을 요청한다(1500–1534행). `reset USBPD`만 보이면 직전 상태값에서 두 비트 중 무엇이 켜졌는지 확인한다.

## 배터리 소프트웨어는 남은 시간을 계산해 중지를 요청한다

`sec_bat_calculate_safety_time()`은 경과 시간과 전력 조건으로 구한 충전전류를 이용해 남은 시간을 갱신한다(4871–4913행). 그래서 `REMAIN_TIME`과 실제 충전 경과 시간을 서로 다른 값으로 읽어야 한다. 모니터는 시간 검사에서 이전에 저장한 남은 값을 확인하고, 같은 주기의 뒤쪽에서 배터리 정보 갱신 조건을 충족하고 충전 모드일 때 남은 시간을 다시 계산한다(5224–5249행).

일반 충전 중에 `sec_bat_time_management()`가 남은 시간 0을 확인하면 `Charging Timer Expired`를 남긴다. 이어 배터리 건강 상태를 `SAFETY_TIMER_EXPIRE`, 충전 상태를 `NOT_CHARGING`으로 바꾸고 `VOTER_TIME_EXPIRED`로 `CHARGING_OFF`를 요청한다(2957–2970행). 재충전에는 `Recharging Timer Expired`가 남는 분기가 있다(2932–2956행). [코드북 · 충전 중지와 벅 전력 경로](/IFPMIC/codebook/charger-off-modes/) · [코드북 · 배터리 모니터의 검사 순서](/IFPMIC/codebook/monitor-order/)

| 먼저 본 기록 | 이어서 확인할 곳 |
|---|---|
| 충전기 IRQ의 `STATUS0~7` | `STATUS3`의 단계 타이머 오류 비트 |
| `watchdog error status` 또는 `reset USBPD` | `STATUS3`의 워치독·입력 과전류 비트와 후속 요청 |
| `Charging Timer Expired` | 배터리 모니터의 `REMAIN_TIME`, 배터리 상태 변경, `VOTER_TIME_EXPIRED` |

TI BQ25890의 공개 문서에서도 충전 안전 타이머와 호스트 워치독의 역할을 각각 읽을 수 있다. 위의 설정값과 로그는 a56x의 S2MF301 드라이버에 해당한다. [TI BQ25890/2 §9.2.7.6 · 충전 안전 타이머](https://www.ti.com/lit/ds/symlink/bq25890.pdf#page=28) · [§9.3.1 · 호스트 모드와 워치독](https://www.ti.com/lit/ds/symlink/bq25890.pdf#page=35)

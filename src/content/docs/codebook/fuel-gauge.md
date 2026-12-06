---
title: FG 코드북 · 80%는 어디에서 온 값일까?
description: sysfs에서 읽은 잔량 80%가 어느 함수에서 왔는지, FG가 보고한 값은 어떤 단위로 저장되는지 살펴본다.
sidebar:
  label: FG · 잔량 읽기
  order: 1
---

단말에서 `cat /sys/class/power_supply/battery/capacity`를 실행했더니 `80`이 표시됐다고 하자. 여기서 `battery`는 조회할 전원 장치의 이름이고 `capacity`는 잔량을 나타내는 속성이다. 배터리 드라이버는 언제 이 값을 얻었을까? 먼저 80을 반환한 줄을 찾고, 그 값을 마지막으로 저장한 곳에서 연료 게이지(FG, Fuel Gauge)가 추정한 충전 상태(SOC, State of Charge)까지 거슬러 올라간다. [하드웨어 편 · FG의 측정과 잔량 추정](/IFPMIC/deep/fuel-gauge/)

![추가 보정이 없을 때 FG의 반환값 8050(80.50%)은 805를 거쳐 정수 80이 된다. 배터리 드라이버는 80을 저장하고, 나중에 sysfs 조회에 이 값으로 응답한다.](/IFPMIC/figures/fg-capacity-code.svg)

## 소스 열기

Samsung Open Source에서 `A556B`를 검색한다. 버전 **A556BXXUIEZJ1**의 **SM-A556B_17_Opensource.zip**을 내려받고 그 안의 `Kernel.tar.gz`를 푼다. 코드북의 제품 소스 경로는 `exynos/device/mx/mx8855/`를 기준으로 적었다. 줄 번호는 이 배포본을, 보드 설정은 a56x EUR open r02를 기준으로 한다. [Samsung Open Source](https://opensource.samsung.com/main)

| 본문에서 부르는 이름 | 기준 디렉터리에서 열 파일 |
|---|---|
| 배터리 | `drivers/battery/common/sec_battery.c` |
| FG | `drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` |
| 보드 | `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` |
| 설정 비트 | `drivers/battery/common/sec_charging_common.h` |
| 빌드 설정 | `arch/arm64/configs/mx8855-sec_defconfig` |

## 읽는 순간에는 배터리 드라이버가 응답한다

공통 커널 소스는 압축을 푼 최상위의 `kernel-6.6/` 아래에 있다. `drivers/power/supply/power_supply_sysfs.c` 194행에는 CAPACITY 속성이 있다. 같은 파일 274–286행에서 읽기 요청을 받은 함수가 장치와 속성을 `power_supply_get_property()`에 넘긴다. 같은 디렉터리의 `power_supply_core.c` 1275–1286행을 보면 이 함수가 해당 장치의 조회 콜백을 호출한다.

배터리 파일 **10191–10195행**에서 `battery`의 조회 콜백이 `sec_bat_get_property()`임을 확인한다. 이 함수의 `POWER_SUPPLY_PROP_CAPACITY` 분기(**7460–7473행**)는 일반적으로 `val->intval = battery->capacity`를 실행한다. 이 줄에서 읽는 것은 앞서 저장한 정수 잔량이다. `fake_capacity`가 설정돼 있으면 70을 반환한다. 그 밖에는 저장값을 읽은 뒤, FULL 상태이고 코드의 추가 조건까지 충족하면 100을 반환한다.

## 값을 마지막으로 갱신한 호출을 찾는다

이번에는 `battery->capacity`가 대입문 **왼쪽**에 나오는 곳을 찾는다. 배터리 파일 **4198행**에서 `sec_bat_get_battery_soc_info()`가 `sec_bat_get_batt_capacity()`의 반환값을 저장한다. **1969–1979행**의 이 함수는 요청 인자를 0으로 초기화하고 `fuelgauge_name`으로 지정한 장치에 일반 잔량을 요청한다. 보드 **4813행**에 적힌 이름이 `s2mf301-fuelgauge`다. 요청이 오류를 반환하면 이전 배터리 잔량을 그대로 돌려준다.

FG 파일 **1862–1877행**에서 RAW 요청과 일반 요청은 모두 `s2mf301_get_rawsoc()`를 호출한다. 이 함수는 **1227–1242행**에서 레지스터 값을 해석하고 보정 SOC를 조회한 뒤, **1295–1297행**에서 `fuelgauge->info.soc`에 상한 10000을 적용해 반환한다. 성공 시 단위는 0.01%다. RAW 요청은 이 결과를 그대로 받고, 일반 요청은 단위 변환과 보정을 더 거친다. 일반 요청에서 음수가 반환되면 FG는 이전에 보관한 정수 잔량 `capacity_old`를 사용한다.

## r02에서 8050을 읽으면 항상 80을 저장할까?

앞 그림처럼 단위만 바꾸면 8050(80.50%)은 805를 거쳐 정수 80이 된다. 10으로 나누는 두 위치는 FG 파일 **1877행과 1914행**이다. 그 사이에 스케일 조정이 있고, 두 번째 나눗셈 뒤에는 이전 잔량을 참조하는 처리가 있다. 특히 이름이 비슷한 `fuelgauge->raw_capacity`에는 **1911행**에서 이미 범위를 제한한 **0.1% 단위** 값이 저장된다.

| 소스에서 확인할 조건 | 일반 잔량을 만드는 데 미치는 영향 |
|---|---|
| 보드 2905–2908행, 설정 비트 609–619행 | 보드 설정값 28은 세 비트(16 + 8 + 4)의 합이다. 비충전 중 잔량 상승 억제, 한 번에 1%p씩 조정, 동적 스케일 조정을 활성화한다. FG 파일 2268행에서 이 보드 속성을 읽는다. |
| 빌드 설정 236–237행, FG 1879–1891행 및 1603–1613행 | 이 설정 파일에는 `CONFIG_UI_SOC_PROLONGING=y`가 있다. 해당 분기에서는 상한을 조정하는 함수를 거쳐 현재의 최소·최대 기준으로 잔량을 다시 계산한다. 보드에 적힌 초기 상한과 운전 중 상한은 달라질 수 있다. |
| FG 1935–1960행 및 1622–1646행 | 초기화하거나 절전 상태에서 복귀할 때는 조건에 따라 이전 잔량을 현재 값에 맞춘다. 일반 보정에서는 이전 정수 잔량에서 새 계산값 쪽으로 한 번에 최대 1%p 이동한다. 충전 중이 아니면 이전 값보다 높은 잔량을 보고하지 않는다. |

같은 8050을 읽어도 보정 조건에 따라 보고 잔량이 달라질 수 있다. 특정 시점의 값을 재현하려면 **그때 적용한 스케일 범위, 이전 정수 잔량, 충전 상태**를 함께 확인한다.

## Android 화면에는 어떻게 이어질까?

a56x 배포 소스에서 확인한 범위는 커널의 `battery/capacity`까지다. 그 뒤의 흐름은 Android 오픈소스 프로젝트(AOSP)의 기본 구현에서 볼 수 있다. Health 계층이 설정된 경로에서 잔량을 읽고, `BatteryService`가 잔량과 기준값을 전달한다. SystemUI는 두 값으로 상태 표시줄의 백분율을 계산한다. [BatteryMonitor](https://android.googlesource.com/platform/system/core/+/2055364f8331ae9d103c4b61a44edb19ebc6a094/healthd/BatteryMonitor.cpp) · [BatteryService](https://android.googlesource.com/platform/frameworks/base/+/d175b6c/services/core/java/com/android/server/BatteryService.java) · [SystemUI](https://android.googlesource.com/platform/frameworks/base/+/9da5f37f8fd18044364ff3d2791338f9709721fc/packages/SystemUI/src/com/android/systemui/statusbar/policy/BatteryControllerImpl.java)

**심화 읽기** · [잔량이 계속 80%인데도 변경 알림이 나갈까?](/IFPMIC/codebook/battery-event/)

**IP를 연결해서 읽기** · [FG에서 배터리 전류를 읽는 시점과 단위](/IFPMIC/codebook/charger-fg-current/)

[실험실 · 배터리 전류와 모델 SOC 비교하기](/IFPMIC/lab/fuel-gauge/)

[실험실 · 같은 80%가 계속 보이는 세 가지 이유](/IFPMIC/lab/fuel-gauge/#soc-reporting)

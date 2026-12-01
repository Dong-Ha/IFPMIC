---
title: FG 코드북 · 80%는 어디에서 온 값일까?
description: a56x에서 battery/capacity를 읽는 순간과 S2MF301의 SOC를 조회해 저장하는 순간을 소스에서 구분한다.
sidebar:
  label: FG · 잔량 읽기
  order: 1
---

단말에서 `cat /sys/class/power_supply/battery/capacity`를 실행하자 `80`이 보인다. 이 숫자를 만든 함수를 찾으려면 경로에서 **누구에게** 무엇을 물었는지 먼저 읽는다. `battery`는 요청을 받은 전원 장치의 이름이고, `capacity`는 그 장치에 물은 속성이다. FG(Fuel Gauge)가 앞서 추정한 SOC(State of Charge)는 이보다 더 세밀한 단위로 배터리 드라이버에 전달된다. [하드웨어 편 · FG의 측정과 잔량 추정](/IFPMIC/deep/fuel-gauge/)

![잔량 갱신 때 FG의 8050이 보정 없이 단위만 바뀌면 805를 거쳐 정수 80으로 저장된다. 이후 sysfs 읽기는 배터리 쪽에 저장한 80을 반환한다.](/IFPMIC/figures/fg-capacity-code.svg)

## 소스 열기

[Samsung Open Source](https://opensource.samsung.com/main)에서 `A556B`를 검색하고 버전 **A556BXXUIEZJ1**의 **SM-A556B_17_Opensource.zip**을 내려받는다. 그 안의 `Kernel.tar.gz`를 풀면 코드북의 네 장을 직접 확인할 수 있다. 제품 코드의 기준 디렉터리는 **`exynos/device/mx/mx8855/`**다. 줄 번호는 이 배포 소스 기준이며, 보드 설정을 인용할 때는 a56x EUR open r02를 사용한다.

| 본문에서 부르는 이름 | 기준 디렉터리에서 열 파일 |
|---|---|
| 배터리 | `drivers/battery/common/sec_battery.c` |
| FG | `drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` |
| 보드 | `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` |
| 설정 비트 | `drivers/battery/common/sec_charging_common.h` |
| 빌드 설정 | `arch/arm64/configs/mx8855-sec_defconfig` |

## 읽는 순간에는 배터리 드라이버가 응답한다

압축을 푼 최상위의 공통 커널에서 먼저 연결을 확인할 수 있다. `kernel-6.6/drivers/power/supply/power_supply_sysfs.c` 194행은 CAPACITY 속성을 정의하고, 274–286행의 읽기 처리는 장치와 속성을 `power_supply_get_property()`에 넘긴다. 같은 디렉터리의 `power_supply_core.c` 1275–1286행에서 등록된 드라이버의 조회 함수로 이어진다.

배터리 파일 **10191–10195행**을 펴면 장치 이름 `battery`와 이 장치의 조회 함수 `sec_bat_get_property()`가 붙어 있다. 이 함수에서 `POWER_SUPPLY_PROP_CAPACITY`를 찾는다(**7460–7473행**). 일반 분기의 대입은 `val->intval = battery->capacity`다. 저장값이 80이면 이 자리에서 80을 복사한다. 같은 함수 안에 FULL 상태와 추가 조건을 만족하면 100으로 보고하는 분기, `fake_capacity` 설정 시 70을 보고하는 분기도 있다. 따라서 sysfs 출력만으로 당시의 FG 반환값을 역산할 수는 없다.

## 값을 마지막으로 갱신한 호출을 찾는다

이제 대입문의 방향을 바꿔 찾는다. 배터리 파일 **4198행**에서 `sec_bat_get_battery_soc_info()`가 `sec_bat_get_batt_capacity()`의 결과를 `battery->capacity`에 쓴다. 후자의 **1969–1979행**에서는 요청 인자를 0으로 초기화하고, `fuelgauge_name`으로 지정한 장치에 일반 `CAPACITY` 조회를 보낸다. 보드 **4813행**에서 그 이름이 `s2mf301-fuelgauge`인 것을 확인할 수 있다. 요청 자체가 오류로 돌아오면 호출자는 이전 배터리 저장값을 유지한다.

FG 파일 **1862–1877행**에서는 같은 속성 안에서도 요청 인자에 따라 갈림길이 생긴다. RAW를 요청한 호출자는 `s2mf301_get_rawsoc()`의 결과를 받는다. 일반 조회는 그 값을 얻은 다음 단위 변환과 보정을 진행한다. 이 함수 이름의 ‘raw’도 칩 레지스터의 비트열과 구분해서 읽어야 한다. **1227–1242행**에는 레지스터에서 얻은 잔량을 해석하고 보정 SOC를 조회하는 코드가 있고, 실제 **1295–1297행**에서 반환하는 값은 `fuelgauge->info.soc`에 상한 10000을 적용한 값이다. 일반 조회 중 이 함수가 음수를 반환하면 FG 쪽에서 `capacity_old`를 사용한다.

## r02에서 8050을 읽으면 항상 80을 저장할까?

앞 그림에서 두 번 나누는 위치는 FG 파일 **1877행과 1914행**이다. 그 사이에 스케일 조정이 있고, 두 번째 나눗셈 뒤에는 이전 잔량을 참조하는 처리가 있다. 특히 이름이 비슷한 `fuelgauge->raw_capacity`에는 **1911행**에서 이미 범위를 제한한 **0.1% 단위** 값이 저장된다.

| 소스에서 확인할 조건 | 일반 잔량을 만드는 데 미치는 영향 |
|---|---|
| 보드 2905–2908행, 설정 비트 609–619행 | 계산 방식 28은 16 + 8 + 4다. 이전 값보다 비정상적으로 오르는 것을 막는 옵션, 한 번에 1%p씩 이동하는 옵션, 동적 스케일 옵션이 들어 있다. FG 파일 2268행에서 이 보드 속성을 읽는다. |
| 빌드 설정 236–237행, FG 1879–1891행 및 1603–1613행 | 이 설정 파일에는 `CONFIG_UI_SOC_PROLONGING=y`가 있다. 해당 분기에서는 상한을 조정하는 함수를 거쳐 현재의 최소·최대 기준으로 잔량을 다시 계산한다. 보드에 적힌 초기 상한과 운전 중 상한은 달라질 수 있다. |
| FG 1935–1960행 및 1622–1646행 | 초기화·복귀 조건에 따라 이전 값을 먼저 맞출 수 있다. 일반 보정 경로에서는 이전 정수 잔량에 한 번에 최대 1%p 접근하고, 충전 중이 아닐 때 상승하는 결과는 이전 값으로 유지한다. |

따라서 특정 시점의 정수 %를 재현하려면 함수의 반환값과 함께 **그때의 스케일 상한, 이전 잔량, 충전 상태**를 확인해야 한다. 여기서 검토한 근거는 배포 소스와 보드 설정이다.

## Android 화면에는 어떻게 이어질까?

AOSP의 기본 경로에서 Health 계층은 설정된 `capacity` 경로에서 잔량을 읽는다. `BatteryService`가 배터리 상태 변경에 잔량 레벨을 실어 보내면 SystemUI가 레벨과 척도로 상태 표시줄 백분율을 구한다. a56x 커널에서 추적한 끝점은 `battery/capacity`이며, 이 마지막 연결은 AOSP 구현을 기준으로 읽는다. [BatteryMonitor](https://android.googlesource.com/platform/system/core/+/2055364f8331ae9d103c4b61a44edb19ebc6a094/healthd/BatteryMonitor.cpp) · [BatteryService](https://android.googlesource.com/platform/frameworks/base/+/d175b6c/services/core/java/com/android/server/BatteryService.java) · [SystemUI](https://android.googlesource.com/platform/frameworks/base/+/9da5f37f8fd18044364ff3d2791338f9709721fc/packages/SystemUI/src/com/android/systemui/statusbar/policy/BatteryControllerImpl.java)

**심화 읽기** · [잔량이 계속 80%인데도 변경 알림이 나갈까?](/IFPMIC/codebook/battery-event/)

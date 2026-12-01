---
title: s2mf301-fuelgauge라는 장치는 누가 만드는가?
description: 부모 드라이버가 FG 자식 장치를 만드는 지점에서 시작해 배터리가 이름으로 잔량을 조회할 수 있게 되는 과정까지 따라간다.
---

배터리 드라이버는 `s2mf301-fuelgauge`라는 이름으로 잔량을 요청한다. 소스에서 이 이름이 나오는 곳마다 쓰임이 조금씩 다르다. 부모 드라이버에서는 **만들 자식 장치의 이름**, FG 드라이버에서는 **등록할 전원 장치의 이름**, 보드 설정에서는 **배터리가 조회할 대상의 이름**이다. 아래 경로는 배포본의 `exynos/device/mx/mx8855/`를 기준으로 한다. [FG 기본 장 · 잔량 읽기](/IFPMIC/codebook/fuel-gauge/)

## 부모가 FG에 마련해 주는 두 가지

S2MF301은 하나의 칩에 여러 기능이 들어 있는 장치(MFD, multi-function device)다. 부모 드라이버는 각 기능을 자식 장치로 등록한다. `drivers/mfd/slsi/s2mf301/s2mf301_core.c` **35–41행**의 `mfd_cell` 배열이 그 목록이다. `CONFIG_FUELGAUGE_S2MF301`이 활성화되면 목록에 `s2mf301-fuelgauge`가 들어간다.

부모 드라이버의 초기화 함수 `s2mf301_i2c_probe()`에서 다음 두 지점을 확인한다.

1. **칩과 통신할 경로.** 337행에서 부모 데이터를 보관한다. 354–366행은 보조 I²C 클라이언트를 만들고 FG용 포인터를 `s2mf301->fg`에 저장한다. 이 배포본에서는 이 코드가 `CONFIG_CHARGER_S2MF301` 조건 안에 있다. 기준 `arch/arm64/configs/mx8855-sec_defconfig` 236행과 263행에서 FG와 Charger가 모두 모듈로 설정된 것을 확인할 수 있다.
2. **드라이버가 붙을 장치.** 367–378행에서 IRQ 초기화가 성공한 뒤 `mfd_add_devices()`에 cell 배열을 넘긴다. 여기서 생성되는 FG 자식은 플랫폼 장치다. 앞에서 만든 I²C 클라이언트는 이 자식이 칩을 읽을 때 사용할 통신 경로다.

## 자식이 잔량 요청을 받을 때까지

| 찾을 곳 | 독자가 확인할 연결 |
|---|---|
| `drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` 2639–2653행 | FG 모듈이 자식 장치와 이름이 같은 플랫폼 드라이버를 등록한다. 이 드라이버의 초기화 콜백이 `s2mf301_fuelgauge_probe()`다. |
| 같은 파일 2438–2456행 | 자식의 초기화 함수는 `dev_get_drvdata(pdev->dev.parent)`로 부모 드라이버의 데이터를 얻는다. 그 안의 `s2mf301->fg`가 FG 레지스터에 접근할 I²C 클라이언트다. |
| 같은 파일 2429–2435행, 2520–2522행 | 전원 장치 설명자에 이름과 조회 콜백 `s2mf301_fg_get_property()`가 함께 있다. 초기화 함수가 이 설명자를 `power_supply_register()`에 넘기고 반환 오류를 확인한다. |
| 보드 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` 4813행 | 소비자인 배터리가 `battery,fuelgauge_name`으로 조회 대상을 지정한다. 이 이름이 위 전원 장치 설명자의 이름과 맞는다. |

배터리가 FG를 찾지 못하면 **자식 장치 생성 → 자식 드라이버 초기화 → 전원 장치 등록** 순서로 확인한다. 부모의 cell 목록에서 이름을 찾았다면 첫 단계의 *등록 대상*을 확인한 것이다. 배터리가 조회할 전원 장치까지 생겼는지는 자식의 `power_supply_register()` 반환값에서 확인한다.

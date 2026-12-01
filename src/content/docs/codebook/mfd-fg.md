---
title: s2mf301-fuelgauge라는 장치는 누가 만드는가?
description: 부모의 MFD cell, 자식 드라이버의 probe, 전원 장치 등록에서 같은 이름이 맡는 역할을 찾는다.
---

[FG 장](/IFPMIC/codebook/fuel-gauge/)에서 배터리는 `s2mf301-fuelgauge`라는 이름으로 잔량을 요청했다. 소스에서 이 이름을 검색하면 부모와 자식 양쪽에 나온다. **부모는 칩 안의 기능을 Linux 장치로 만들고, 자식 드라이버는 그 기능을 잔량 조회가 가능한 전원 장치로 등록한다.** 아래 경로는 같은 배포본의 `exynos/device/mx/mx8855/` 기준이다.

## 부모가 FG에 마련해 주는 두 가지

부모 파일 `drivers/mfd/slsi/s2mf301/s2mf301_core.c`에서 MFD(multi-function device)는 하나의 칩을 여러 기능 장치로 나누는 역할을 한다. **35–41행**의 cell 배열에는 `CONFIG_FUELGAUGE_S2MF301` 조건으로 `s2mf301-fuelgauge`가 들어간다. 이것이 만들 자식 장치의 이름이다.

부모의 `s2mf301_i2c_probe()`로 내려가면 두 종류의 준비가 보인다.

1. **칩과 통신할 경로.** 337행에서 부모 데이터를 보관한다. 354–366행은 보조 I²C client를 만들고 FG용 포인터를 `s2mf301->fg`에 저장한다. 이 배포본에서는 이 코드가 `CONFIG_CHARGER_S2MF301` 조건 안에 있다. 기준 `arch/arm64/configs/mx8855-sec_defconfig` 236행과 263행에서 FG와 Charger가 모두 모듈로 설정된 것을 확인할 수 있다.
2. **드라이버가 붙을 장치.** 367–378행에서 IRQ 초기화가 성공한 뒤 `mfd_add_devices()`에 cell 배열을 넘긴다. 여기서 생성되는 FG 자식은 platform 장치다. 앞에서 만든 I²C client는 이 자식이 칩을 읽을 때 사용할 통신 경로다.

## 자식이 잔량 요청을 받을 때까지

| 찾을 곳 | 독자가 확인할 연결 |
|---|---|
| `drivers/battery/fuelgauge/s2mf301_fuelgauge/s2mf301_fuelgauge.c` 2639–2653행 | 같은 이름의 `platform_driver`가 `s2mf301_fuelgauge_probe()`를 등록한다. cell을 등록한 지점과 자식 probe가 성공한 지점은 따로 확인할 수 있다. |
| 같은 파일 2438–2456행 | 자식 probe가 `dev_get_drvdata(pdev->dev.parent)`로 부모를 찾고, `s2mf301->fg`를 자신의 I²C client로 가져온다. |
| 같은 파일 2429–2435행, 2520–2522행 | 전원 장치 설명자에 이름과 조회 콜백 `s2mf301_fg_get_property()`가 함께 있다. probe가 이 설명자를 `power_supply_register()`에 넘기고 반환 오류를 확인한다. |
| 보드 `arch/arm64/boot/dts/samsung/a56x/a56x_eur_open_w00_r02.dtso` 4813행 | 소비자인 배터리가 `battery,fuelgauge_name`으로 조회 대상을 지정한다. 이 이름이 위 전원 장치 설명자의 이름과 맞는다. |

소스를 읽다가 “FG가 없다”는 상황을 만나면 **부모가 자식 장치를 생성했는지, 자식 probe가 호출됐는지, 전원 장치 등록이 성공했는지**를 순서대로 좁힐 수 있다. 세 단계가 이어진 뒤에야 FG 장에서 읽은 이름 기반 조회가 어느 공급자에게 도달하는지 설명할 수 있다.

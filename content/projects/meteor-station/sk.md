# Rádiová meteorická stanica

Stanica v Hlohovci pasívne prijíma odrazy signálu francúzskeho radaru GRAVES na frekvencii **143,050 MHz** od ionizovaných meteorických stôp.

```python
# Ukážka výpočtu dopplerovského posunu v Hz
def doppler_shift_hz(rel_velocity_mps: float, freq_hz: float = 143_050_000.0) -> float:
    c = 299_792_458.0
    return -2.0 * freq_hz * (rel_velocity_mps / c)
# Radio Meteor Station

The station in Hlohovec passively monitors reflections from the French GRAVES radar at **143.050 MHz** off ionized meteor trails.

```python
# Example Doppler shift calculation in Hz
def doppler_shift_hz(rel_velocity_mps: float, freq_hz: float = 143_050_000.0) -> float:
    c = 299_792_458.0
    return -2.0 * freq_hz * (rel_velocity_mps / c)
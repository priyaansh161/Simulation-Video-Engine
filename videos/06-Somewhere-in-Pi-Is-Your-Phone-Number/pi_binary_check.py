# Binary expansion of pi, and where short ASCII words first show up. Run: python pi_binary_check.py
import math
K = 1_000_000                      # bits of pi to compute
one = 1 << (K + 64)
def arccot(x):
    total = term = one // x
    x2 = x * x; n = 3; sign = -1
    while term:
        term //= x2
        total += sign * (term // n)
        sign = -sign; n += 2
    return total
pi_fix = 4 * (4 * arccot(5) - arccot(239))
frac = (pi_fix - (3 << (K + 64))) >> 64         # fractional bits as an integer of K bits
bits = bin(frac)[2:].zfill(K)
print("pi in binary: 11." + bits[:50])
assert bits.startswith("00100100001111110110101010001000100001011010001100")
def asc(w): return "".join(f"{ord(c):08b}" for c in w)
for w in ["A", "Pi", "Hi", "pi", "I", "Go"]:
    i = bits.find(asc(w))
    print(f"{w!r} ({len(w)*8} bits) first at binary place", i + 1 if i >= 0 else f"not in first {K:,} bits")
L = 8 * 1024 * 1024                  # 1 MB photo in bits
print("1 MB = bits:", L, "; expected search length ~ 2^bits = 10^", round(L * math.log10(2)))
print("digits needed just to write that position number:", round(L * math.log10(2)))

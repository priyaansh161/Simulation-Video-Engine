# Computes pi digits (Machin formula, big ints) and checks digit-search facts. Run: python pi_search_check.py
import sys, time
sys.set_int_max_str_digits(0)
N = 200_000
G = 10
def arccot(x, one):
    total = term = one // x
    x2 = x * x; n = 3; sign = -1
    while term:
        term //= x2
        total += sign * (term // n)
        sign = -sign; n += 2
    return total
t = time.time()
one = 10 ** (N + G)
pi = 4 * (4 * arccot(5, one) - arccot(239, one))
s = str(pi)[: N + 1]          # "3" + digits
d = s[1:]                      # decimals only, position 1 = first decimal
assert d.startswith("14159265358979323846264338327950288"), "pi check failed"
print("digits", len(d), "seconds", round(time.time() - t))
def first(sub):
    i = d.find(sub); return i + 1 if i >= 0 else None
# 1) every k-digit string: when has it been complete?
for k in (1, 2, 3, 4):
    pos = [first(f"{i:0{k}d}") for i in range(10 ** k)]
    miss = sum(p is None for p in pos)
    print(f"k={k}: strings found {10**k-miss}/{10**k}, latest first-appearance {max(p for p in pos if p)}")
# 2) 6-digit strings coverage in 200k digits (expected ~ 1-exp(-0.2) = 18%)
seen6 = {d[i:i+6] for i in range(len(d) - 5)}
print("distinct 6-digit strings in 200k digits:", len(seen6), "of 1,000,000")
# 3) famous things
for name, sub in [("999999", "999999"), ("all ten digits 4592307816", "4592307816"), ("000", "000"), ("0123456", "0123456"), ("314159 (pi in pi)", "314159"), ("1234567", "1234567"), ("123456789", "123456789")]:
    print(name, "first at", first(sub))

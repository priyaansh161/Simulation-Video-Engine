# v026 The padlock: the owner's points

As given (close to the owner's own words):
- There is a strange problem that helps banking systems make their locks foolproof.
- These padlocks are a special type of maths problem: very easy to solve one way, almost impossible to solve in reverse.
- Example: take two huge prime numbers, p and q, each with 300 digits. A computer multiplies them easily and gives n = p x q, a number of 600 digits. Going back from n to p and q is the hard part.
- The bank works out the unlocking number and opens your payment in 1 second.

**The one claim:** the lock on your money is a sum that is easy forwards and hopeless backwards.

**What each point needs**
| Point | Status | How we can say it honestly |
|---|---|---|
| Foolproof | Too strong | It has been opened before, when the number was too small (S1-S4). |
| Almost impossible in reverse | True, with care | Nobody has found a fast way. Nobody has proved there isn't one (S8). |
| 300-digit primes, 600-digit n | True | The common size today is 617 digits, made of two primes of about 309 (S9). |
| The bank opens your payment with it | Needs rewording | In modern connections this lock mainly proves "I really am your bank". A different method agrees the secret key (S10). |

**Missing from the points:** a person, a danger, a question. IDEAS.md offers three.

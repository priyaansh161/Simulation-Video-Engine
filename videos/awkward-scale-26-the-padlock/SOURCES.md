# v026 sources (checked 2026-12-28)

Tier 1 = official or original, 2 = established reporting or reference, 3-4 = weaker.

| Id | Claim | Source | Tier | Confidence |
|---|---|---|---|---|
| S1 | Serge Humpich, 36, engineer. Sentenced in Paris on 25 Feb 2000: 10 months suspended, 12,000 francs fine, one symbolic franc in damages | https://www.theregister.com/2000/02/26/french_credit_card_hacker_convicted/ | 2 | checked |
| S2 | He bought a used payment terminal and studied it; ten home-made cards bought eleven books of Metro tickets at Balard (about 9 am, rush hour) and Charles Michels stations | https://en.wikipedia.org/wiki/Serge_Humpich and https://fr.wikipedia.org/wiki/Serge_Humpich (quotes his book, Le cerveau bleu, p. 86-88) | 2 | checked on Wikipedia; book itself not read |
| S3 | He approached the card group through lawyers in summer 1998 to sell his know-how. The hearing was told the test was done at the group's request, on blank cards it supplied, and that his phone was tapped | S1, S2 | 2 | **single source (S1) for "at their request" and the phone tap**; sums of money never confirmed, do not use |
| S4 | The cards accepted any four-digit PIN and worked in shop-type terminals, not cash machines | S1 | 2 | single source |
| S5 | Part of his method was factoring the cards' public number: 320 or 321 bits, about 96-97 digits. Experts had called it too short since 1988. Later replaced by a 768-bit number | S1; http://mathweb.free.fr/crypto/moderne/cb.php3 | 2 | checked; sources differ by one bit, so say "about a hundred digits" |
| S6 | Appeal court upheld the verdict, Dec 2000; he lost his job | S2 | 2 | checked on Wikipedia |
| S7 | 1977 challenge number, 129 digits, $100 prize, opened 1994 by 600+ volunteers and about 1,600 machines. The 40 quadrillion years was Rivest's 1977 estimate for a **125-digit** number | https://en.wikipedia.org/wiki/The_Magic_Words_are_Squeamish_Ossifrage | 2 | checked; original magazine not read |
| S8 | No fast method is publicly known; none has been proved impossible | S7 page ("it is not known whether..."); Weis (S11) says the known method did not get meaningfully faster | 2 | wording to be backed by a textbook or survey before the script |
| S9 | A 2048-bit number has 617 digits | computed | 1 | checked |
| S10 | In TLS 1.3 the old way of sending the key with RSA is removed; RSA can still be used to prove who the server is | https://www.rfc-editor.org/rfc/rfc9846.html (July 2026, replaces RFC 8446) | 1 | intro read; say "can be", as many banks may use a different signature |
| S11 | Largest general number of this kind opened in public: RSA-896, 270 digits, 19 Sep 2026, Stephen Weis at Anthropic with Claude; up to 2,048 idle GPUs, 10 days, about 30 GPU-years. He says it does not affect RSA-2048 | https://saweis.net/posts/rsa-896.html | 1 | checked: multiplied the two published primes myself, they are prime and give the number |
| S12 | Before it: RSA-260, 260 digits, 3 Sep 2026 (Eric Lu, Cognition). After it: RSA-270, 12 Nov 2026, slightly smaller than RSA-896. **The often-quoted 2020 record (RSA-250) is out of date** | https://en.wikipedia.org/wiki/RSA_numbers | 2 | checked; look again just before upload |
| S13 | A large quantum computer could do it: under a million noisy qubits, under a week (estimate, May 2025). Later 2026 papers claim far fewer. No machine has done it | https://arxiv.org/abs/2505.15917 ; https://scottaaronson.blog/?p=9564 | 1-2 | estimate, not an event; later papers seen only in search results |
| S14 | US standards body NIST: deprecated after 2030, not allowed under its standards after 2035 | https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf | 1 | read in the report |

To settle if story A is chosen: a second source for S3 and S4 (Liberation 25 Feb 2000, L'Express 1 July 1999), and the exact 1998 date.

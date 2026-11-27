# YouTube API Services audit: draft answers

Form: https://support.google.com/youtube/contact/yt_api_form
Goal: pass the compliance audit so uploads from project **awkward-scale (#91837150717)** are no longer locked to Private. **No extra quota requested.**

Items marked **⚠ YOU** are personal details only you can fill in.

---

## Section 1: Request type
- **Reason:** Complete a compliance audit to request additional quota
  *(The only option for a first audit. In Section 5 we pick "No change/Default quota".)*

## Section 2: Organisation and contact information
- **Applying as:** As an individual user
- **Full legal name:** ⚠ YOU
- **Organisation legal name:** Awkward Scale (individual creator), or leave blank if allowed
- **Website:** https://awkwardscale.motiflabs.in
- **Country:** India
- **Street / City / State / Postcode:** ⚠ YOU
- **Category:** Media & Entertainment (or closest option)
- **Organisation size/type:** Independent developer/Sole trader
- **Primary contact:** ⚠ YOUR NAME, awkwardscale@motiflabs.in
- **Technical contact:** Same as primary contact
- **Business contact:** Same as primary contact

## Section 3: Business model and Google contacts
- **Describe your work as it relates to YouTube:**
  > I run Awkward Scale (youtube.com/@awkwardscale), an educational YouTube channel of animated "what if" physics simulations and data-driven infographics. Awkward Scale Studio is a private command-line tool on my own computer that I use to upload my finished videos to my own channel (always as private or scheduled, which I then review and publish manually in YouTube Studio), set their titles, descriptions, thumbnails and playlists, and read my own channel's analytics to improve future videos. It has no other users and is not offered to the public.
- **Target audience:** Internal users
- **How does the API client monetise:** Free-of-charge service (we do not charge users). *(The tool earns nothing; the channel may later earn through the normal YouTube Partner Program.)*
- **Ads on/within YouTube content:** Not applicable
- **Google/YouTube partner manager:** No, I do not have a Google representative
- **How did you learn about the API:** Google search / YouTube developer documentation
- **Content owner ID / Google Ads IDs:** leave blank

## Section 4: API client overview
- **API client name:** Awkward Scale Studio
- **Contains "YouTube":** No
- **Primary access URL:** https://awkwardscale.motiflabs.in/
- **Privacy policy URL:** https://awkwardscale.motiflabs.in/privacy.html
- **Terms of Service URL:** https://awkwardscale.motiflabs.in/terms.html
- **Publicly accessible:** No
- **Special instructions for access:**
  > Awkward Scale Studio is a private single-user desktop command-line tool that runs only on the channel owner's computer. It has no web login and no demo account. It authenticates with Google OAuth 2.0 (installed-app flow) for the owner's own channel only. Screenshots of the OAuth consent flow, the upload interface, the architecture diagram and the user flow are attached.

## Section 5: Use cases (1 project)
- **Number of projects:** 1
- **Google Cloud project number:** 91837150717
- **Use case categories:** Video uploading and account management; Tools for creators
- **Requires Google sign-in (OAuth 2.0):** Yes
- **Use case description:**
  > Single-user tool for the owner of the Awkward Scale channel. (1) Upload: videos.insert uploads a finished video as private or scheduled (status.containsSyntheticMedia is set honestly because videos are AI-assisted). thumbnails.set sets the thumbnail. videos.update edits title, description, tags and chapters. playlists/playlistItems organise series. (2) Analytics: YouTube Analytics reports.query with ids=channel==MINE reads views, watch time and audience retention for the owner's own videos, to plan better videos. Analytics are stored locally and refreshed or deleted within 30 days. No data from other users is accessed, stored, shared or sold.
- **Derived metrics / data storage policies:** tick "I have read and agree…"
- **Expected API usage volume:** the lowest option (about 1–3 uploads per week, well under 10,000 units/day)
- **Endpoints:** youtube.videos.insert, youtube.videos.update, youtube.videos.list, youtube.thumbnails.set, youtube.channels.list, youtube.playlists.insert, youtube.playlists.list, youtube.playlistItems.insert, youtube.playlistItems.list, youtube.captions.insert, youtube.captions.list
- **Requested quota:** No change/Default quota (10K quota points)

### Files to attach (folder `audit/`)
| Form field | File |
|---|---|
| Privacy policy screenshots | `01_privacy_policy.png` |
| Homepage screenshot | `02_homepage.png` |
| Terms of Service documentation | `03_terms_of_service.png` |
| Conditional evidence (OAuth + upload) | `04a_oauth_1_testing_notice.png`, `04a_oauth_2_consent_scopes.png`, `04a_oauth_3_unverified_notice.png`, `04a_oauth_4_revocation_page.jpg`, `04b_upload_interface_dry_run.png` |

## Section 6: Evidence
| Form field | File |
|---|---|
| Architecture diagram | `05_architecture_diagram.png` |
| User flow diagrams | `06_user_flow_diagram.png` |

## Section 7: Attestations
Tick all the boxes (ToS, Privacy Policy, developer policies, accuracy, data-usage consent, support recording). Then **⚠ YOU** complete the reCAPTCHA and click **Submit**.

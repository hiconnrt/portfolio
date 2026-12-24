# JAVA · Polish round

Local review on `cinematic` from `before-polish` (`bed41bc`). The supplied 65 files were followed by fixes for Earth’s size change, portrait framing, texture loading and hidden social labels. The [README](README.md) lists the replacement maps. Nothing was pushed or published.

- The production build and all 10 tests passed, including a new Earth regression test. Chrome loaded all six pages, 11 gallery images and five share images with no missing local files or console errors.
- Checked the 11 references, both scroll directions, Tab, Plain view, fast and slow pointer movement, and all 25 skills. Viewports were 390 × 844, 820 × 1180, 1440 × 900, 2455 × 1250 and 3440 × 1440.
- Chrome 159 on the RTX 5060 at 1280 × 720 with `?stats=1` averaged 180.1 fps at the opening, 180.2 for planets, About and Earth, 177.8 for Skills and 180.1 for the black hole. The prior four measured scenes averaged about 180 each. Planets and About had no prior samples. Black hole quality stayed at 0.85.
- At 2455 × 1250, the slow About to JM Safe round trip averaged 179.8 fps with no frame over 25 ms after preloading. The 20-second full scroll averaged 161 fps versus 166 previously, with occasional pauses up to 144 ms versus 128 ms. Local evidence is in `prompt/shots/polish/`.
- Mouse and keyboard input were automated. A physical mouse, physical phones, other browsers, external destinations and a real face photo were not tested. The dotted JAVA placeholder remains until the photo arrives. LinkedIn and X URLs and the astronaut image source and permission are pending.

# Hand-authored editorial metadata for every book in the Bible text.
# Dates are approximate scholarly ranges; "status" says how settled they are.
# id = USFX/Paratext id used throughout the app (stable verse keys: GEN.1.1)
# step = STEPBible book code, ob = name used by the OpenBible.info dataset,
# osis = OSIS code (Theographic dataset)

# fields: id, name, short, abbrs, coll, genre, step, ob, osis,
#         composed, status, author, summary
B = []
def b(id, name, abbrs, coll, genre, step, ob, osis, composed, status, author, summary, short=None):
    B.append(dict(id=id, name=name, short=short or name, abbrs=abbrs, coll=coll, genre=genre,
                  step=step, ob=ob, osis=osis, composed=composed, status=status,
                  author=author, summary=summary))

T = "Traditionally attributed to Moses. Most critical scholars see the Pentateuch as compiled from earlier sources and traditions, reaching its final form around the Persian period (c. 6th–5th century BCE); the process and sources are actively debated."
b("GEN","Genesis",["gen","ge","gn"],"OT","Narrative","Gen","Genesis","Gen","Final form c. 6th–5th c. BCE","debated",T,
  "Origins of the world, humanity and Israel's ancestors, from creation and the flood to Abraham, Isaac, Jacob and Joseph.")
b("EXO","Exodus",["exo","ex","exod"],"OT","Narrative and law","Exo","Exodus","Exod","Final form c. 6th–5th c. BCE","debated",T,
  "Israel's deliverance from Egypt, the covenant at Sinai, the law, and the building of the tabernacle.")
b("LEV","Leviticus",["lev","le","lv"],"OT","Law","Lev","Leviticus","Lev","Final form c. 6th–5th c. BCE","debated",T,
  "Instructions for sacrifice, priesthood, purity and holiness, including the Day of Atonement and the call to 'love your neighbour'.")
b("NUM","Numbers",["num","nu","nm"],"OT","Narrative and law","Num","Numbers","Num","Final form c. 6th–5th c. BCE","debated",T,
  "Israel's wilderness journey from Sinai to the edge of Canaan, with censuses, rebellions and laws.")
b("DEU","Deuteronomy",["deu","dt","deut"],"OT","Law and speech","Deu","Deuteronomy","Deut","Core often linked to the 7th c. BCE (Josiah's reform); final form later","debated",
  "Traditionally attributed to Moses. Many scholars connect its core to the 'book of the law' found under King Josiah (c. 622 BCE, 2 Kings 22), with later expansion.",
  "Moses' farewell speeches restating the covenant, including the Shema (6:4–5).")
DH = "Anonymous. Many scholars treat Joshua–Kings as a 'Deuteronomistic History' compiled in the late monarchy and exile (c. 7th–6th c. BCE) from older sources; the theory and its details are debated."
b("JOS","Joshua",["jos","josh","jsh"],"OT","Historical narrative","Jos","Joshua","Josh","c. 7th–6th c. BCE (compiled)","debated",DH,
  "Israel's entry into Canaan under Joshua and the allotment of the land. The historicity of the conquest account is debated by archaeologists.")
b("JDG","Judges",["jdg","judg","jg"],"OT","Historical narrative","Jdg","Judges","Judg","c. 7th–6th c. BCE (compiled)","debated",DH,
  "Cycles of unfaithfulness, oppression and deliverance by leaders such as Deborah, Gideon and Samson.")
b("RUT","Ruth",["rut","ru","rth"],"OT","Short story","Rut","Ruth","Ruth","Monarchic or post-exilic (c. 6th–4th c. BCE), debated","debated",
  "Anonymous.","A Moabite widow's loyalty to her Israelite mother-in-law; she becomes an ancestor of King David.")
b("1SA","1 Samuel",["1sa","1sam","1 sam","1 samuel","1sm"],"OT","Historical narrative","1Sa","1 Samuel","1Sam","c. 7th–6th c. BCE (compiled)","debated",DH,
  "Samuel, the rise of kingship under Saul, and David's rise.")
b("2SA","2 Samuel",["2sa","2sam","2 sam","2 samuel","2sm"],"OT","Historical narrative","2Sa","2 Samuel","2Sam","c. 7th–6th c. BCE (compiled)","debated",DH,
  "David's reign, with his successes, the covenant promise of a dynasty (ch. 7) and family turmoil.")
b("1KI","1 Kings",["1ki","1kgs","1 kings","1 kgs","1k"],"OT","Historical narrative","1Ki","1 Kings","1Kgs","c. 6th c. BCE (compiled)","debated",DH,
  "Solomon, the temple, the division of the kingdom, and the prophet Elijah.")
b("2KI","2 Kings",["2ki","2kgs","2 kings","2 kgs","2k"],"OT","Historical narrative","2Ki","2 Kings","2Kgs","c. 6th c. BCE (compiled)","debated",DH,
  "The divided kingdoms until Assyria destroys Israel (722 BCE) and Babylon destroys Jerusalem (587/586 BCE).")
CH = "Anonymous ('the Chronicler'); Jewish tradition links it to Ezra. Usually dated to the late Persian or early Hellenistic period."
b("1CH","1 Chronicles",["1ch","1chr","1 chronicles","1 chron"],"OT","Historical narrative","1Ch","1 Chronicles","1Chr","c. 400–250 BCE","approximate",CH,
  "Genealogies from Adam, then David's reign retold with emphasis on temple worship.")
b("2CH","2 Chronicles",["2ch","2chr","2 chronicles","2 chron"],"OT","Historical narrative","2Ch","2 Chronicles","2Chr","c. 400–250 BCE","approximate",CH,
  "Solomon and the kings of Judah to the exile, ending with Cyrus's decree permitting return.")
b("EZR","Ezra",["ezr","ezra"],"OT","Historical narrative","Ezr","Ezra","Ezra","c. 400–300 BCE","approximate",
  "Anonymous compiler using first-person memoirs attributed to Ezra.","Return from exile, rebuilding of the temple, and Ezra's reforms.")
b("NEH","Nehemiah",["neh","ne"],"OT","Historical narrative","Neh","Nehemiah","Neh","c. 400–300 BCE","approximate",
  "Incorporates first-person memoirs of Nehemiah; compiled later.","Nehemiah rebuilds Jerusalem's walls and renews the covenant community.")
b("EST","Esther",["est","esth","es"],"OT","Short story","Est","Esther","Esth","c. 4th–3rd c. BCE","approximate",
  "Anonymous.","A Jewish queen in Persia averts a massacre; the origin of Purim. The Hebrew text never mentions God.")
b("JOB","Job",["job","jb"],"OT","Wisdom poetry","Job","Job","Job","c. 6th–4th c. BCE","debated",
  "Anonymous.","A righteous man's suffering and his debate with friends and with God about justice.")
b("PSA","Psalms",["psa","ps","psalm","pss","psm"],"OT","Poetry and song","Psa","Psalms","Ps","Composed over centuries; collected by c. 3rd c. BCE","debated",
  "Many authors. Superscriptions name David, Asaph, the sons of Korah and others; their meaning and date are debated.",
  "Israel's hymnbook of praise, lament, thanksgiving, royal and wisdom psalms, in five books.", short="Psalms")
b("PRO","Proverbs",["pro","prov","pr","prv"],"OT","Wisdom","Pro","Proverbs","Prov","Collections from the monarchy onward; final form post-exilic","approximate",
  "Collections attributed to Solomon, 'the wise', Agur and Lemuel.","Practical and theological sayings on wisdom, folly and everyday life.")
b("ECC","Ecclesiastes",["ecc","eccl","ec","qoh"],"OT","Wisdom","Ecc","Ecclesiastes","Eccl","c. 3rd c. BCE","debated",
  "'Qohelet' (the Teacher), traditionally identified with Solomon; most scholars date the language to the Persian or Hellenistic period.",
  "A searching reflection on meaning, mortality and the limits of human wisdom.")
b("SNG","Song of Songs",["sng","song","sos","song of solomon","canticles","ss"],"OT","Love poetry","Sng","Song of Solomon","Song","Debated (c. 10th–3rd c. BCE)","debated",
  "Attributed to Solomon in its title; authorship and date are uncertain.","Love poetry between two lovers, read allegorically in Jewish and Christian traditions.")
b("ISA","Isaiah",["isa","is"],"OT","Prophecy","Isa","Isaiah","Isa","Chs 1–39 largely 8th c. BCE; 40–55 c. 540s BCE; 56–66 later (critical view)","debated",
  "Traditionally Isaiah son of Amoz (8th c. BCE). Most critical scholars see later prophetic writings in chs. 40–66; many traditional readers maintain single authorship.",
  "Judgment and hope for Judah, with the Holy One of Israel, the servant songs and the promise of a renewed Zion.")
b("JER","Jeremiah",["jer","je","jr"],"OT","Prophecy","Jer","Jeremiah","Jer","Late 7th–early 6th c. BCE, with later editing","approximate",
  "Jeremiah, with his scribe Baruch; the Greek (Septuagint) version is about one-eighth shorter and differently ordered.",
  "Warnings before Jerusalem's fall, laments, and the promise of a new covenant (31:31–34).")
b("LAM","Lamentations",["lam","la"],"OT","Poetic lament","Lam","Lamentations","Lam","Soon after 587/586 BCE","approximate",
  "Anonymous; traditionally Jeremiah.","Acrostic laments over the destruction of Jerusalem.")
b("EZK","Ezekiel",["ezk","ezek","eze"],"OT","Prophecy","Ezk","Ezekiel","Ezek","c. 593–571 BCE","approximate",
  "Ezekiel, a priest among the exiles in Babylon.","Visions of God's glory leaving and returning, judgment, and restoration of the dry bones.")
b("DAN","Daniel",["dan","da","dn"],"OT","Court tales and apocalyptic","Dan","Daniel","Dan","Final form c. 167–164 BCE (critical view); 6th c. BCE (traditional)","debated",
  "Traditionally Daniel in the 6th c. BCE. Most critical scholars date the visions (chs. 7–12) to the persecution under Antiochus IV. Written partly in Aramaic (2:4b–7:28).",
  "Stories of faithful Jews in a foreign court and apocalyptic visions of kingdoms and God's final kingdom.")
b("HOS","Hosea",["hos","ho"],"OT","Prophecy","Hos","Hosea","Hos","Mid–late 8th c. BCE","approximate","Hosea, prophet to the northern kingdom.",
  "Hosea's marriage as a picture of God's faithful love for unfaithful Israel.")
b("JOL","Joel",["jol","joel","jl"],"OT","Prophecy","Jol","Joel","Joel","Debated (9th–4th c. BCE)","debated","Joel son of Pethuel.",
  "A locust plague, the Day of the LORD, and the outpouring of the Spirit.")
b("AMO","Amos",["amo","am","amos"],"OT","Prophecy","Amo","Amos","Amos","c. 760–750 BCE","approximate","Amos, a herdsman from Tekoa.",
  "Social justice and judgment on Israel, with the call to 'let justice roll down like waters'.")
b("OBA","Obadiah",["oba","ob","obad"],"OT","Prophecy","Oba","Obadiah","Obad","Probably after 587/586 BCE","approximate","Obadiah.","Judgment on Edom.")
b("JON","Jonah",["jon","jnh","jonah"],"OT","Prophetic narrative","Jon","Jonah","Jonah","Probably post-exilic","debated","Anonymous; about the 8th-century prophet named in 2 Kings 14:25.",
  "A reluctant prophet, a great fish, and God's mercy to Nineveh.")
b("MIC","Micah",["mic","mi"],"OT","Prophecy","Mic","Micah","Mic","Late 8th c. BCE, with later additions","approximate","Micah of Moresheth.",
  "Judgment and hope; 'do justice, love kindness, walk humbly' (6:8).")
b("NAM","Nahum",["nam","nah","na"],"OT","Prophecy","Nam","Nahum","Nah","c. 663–612 BCE","approximate","Nahum the Elkoshite.","The fall of Nineveh.")
b("HAB","Habakkuk",["hab","hb"],"OT","Prophecy","Hab","Habakkuk","Hab","Late 7th c. BCE","approximate","Habakkuk.",
  "A prophet questions God about injustice; 'the righteous shall live by faith(fulness)' (2:4).")
b("ZEP","Zephaniah",["zep","zeph","zp"],"OT","Prophecy","Zep","Zephaniah","Zeph","c. 640–620 BCE","approximate","Zephaniah.","The Day of the LORD and restoration of a humble remnant.")
b("HAG","Haggai",["hag","hg"],"OT","Prophecy","Hag","Haggai","Hag","520 BCE","established","Haggai; oracles are precisely dated to Darius I's second year.","A call to rebuild the temple after the exile.")
b("ZEC","Zechariah",["zec","zech","zc"],"OT","Prophecy and apocalyptic","Zec","Zechariah","Zech","Chs 1–8 c. 520–518 BCE; chs 9–14 later","debated","Zechariah; many scholars assign chs. 9–14 to later hands.",
  "Night visions of restoration, and oracles of a coming humble king.")
b("MAL","Malachi",["mal","ml"],"OT","Prophecy","Mal","Malachi","Mal","c. 5th c. BCE","approximate","'Malachi' means 'my messenger'; possibly a title rather than a name.",
  "Disputes about faithful worship and the promise of a messenger before the Day of the LORD.")

# Deuterocanonical / Apocrypha (as present in the World English Bible)
b("TOB","Tobit",["tob","tb"],"DC","Short story","Tob","Tobit","Tob","c. 225–175 BCE","approximate","Anonymous; fragments in Aramaic and Hebrew were found at Qumran.",
  "A pious exile, his son's journey guided by the angel Raphael, and healing.")
b("JDT","Judith",["jdt","jdth","judith"],"DC","Short story","Jdt","Judith","Jdt","c. 150–100 BCE","approximate","Anonymous.",
  "A widow saves her town by killing the Assyrian general Holofernes.")
b("ESG","Esther (Greek)",["esg","esther greek","add esth","gk esth"],"DC","Short story","EsG","Esther (Greek)","AddEsth","Additions c. 2nd–1st c. BCE","approximate",
  "The Greek version of Esther with six additional passages (A–F) that add prayers and mention God.",
  "Esther in its longer Greek form, used in Catholic and Orthodox Bibles.")
b("WIS","Wisdom of Solomon",["wis","wisdom","ws"],"DC","Wisdom","Wis","Wisdom","Wis","c. 1st c. BCE – early 1st c. CE","approximate",
  "Anonymous Greek-speaking Jewish author, probably in Alexandria, writing in Solomon's voice.",
  "Wisdom personified, immortality of the righteous, and reflection on the exodus.")
b("SIR","Sirach",["sir","ecclus","ecclesiasticus","ben sira"],"DC","Wisdom","Sir","Sirach","Sir","c. 190–180 BCE; Greek translation after 132 BCE","established",
  "Jesus ben Sira of Jerusalem; translated into Greek by his grandson, who says so in a prologue. Large parts of the Hebrew were recovered from the Cairo Genizah, Qumran and Masada.",
  "Instruction in wisdom, piety and conduct, ending with praise of Israel's ancestors.", short="Sirach")
b("BAR","Baruch",["bar","ba"],"DC","Prophetic / wisdom","Bar","Baruch","Bar","c. 2nd–1st c. BCE","debated","Attributed to Baruch, Jeremiah's scribe; most scholars see a later composite work.",
  "Confession, wisdom poem, and consolation for exiles.")
b("LJE","Letter of Jeremiah",["lje","epjer","letter of jeremiah"],"DC","Polemic","LJe","Letter of Jeremiah","EpJer","c. 4th–2nd c. BCE","debated","Attributed to Jeremiah. Printed as Baruch chapter 6 in Catholic Bibles.",
  "A satire against idols.")
b("S3Y","Song of the Three Young Men",["s3y","prayer of azariah","song of three","azariah"],"DC","Prayer and hymn","S3Y","Song of Three","PrAzar","c. 2nd–1st c. BCE","approximate",
  "An addition to Daniel 3 in the Greek versions (Catholic Daniel 3:24–90).","Prayer of Azariah and hymn of the three men in the furnace.")
b("SUS","Susanna",["sus"],"DC","Short story","Sus","Susanna","Sus","c. 2nd–1st c. BCE","approximate","An addition to Daniel in the Greek versions (Catholic Daniel 13).",
  "Young Daniel exposes false witnesses against a virtuous woman.")
b("BEL","Bel and the Dragon",["bel"],"DC","Short story","Bel","Bel and the Dragon","Bel","c. 2nd–1st c. BCE","approximate","An addition to Daniel in the Greek versions (Catholic Daniel 14).",
  "Daniel exposes the priests of Bel and defeats a dragon worshipped in Babylon.")
b("1MA","1 Maccabees",["1ma","1macc","1 maccabees","1 mac"],"DC","Historical narrative","1Ma","1 Maccabees","1Macc","c. 100 BCE","approximate",
  "Anonymous Judean author; composed in Hebrew, preserved in Greek.","The Maccabean revolt against Antiochus IV and the Hasmonean leaders (175–134 BCE).")
b("2MA","2 Maccabees",["2ma","2macc","2 maccabees","2 mac"],"DC","Historical narrative","2Ma","2 Maccabees","2Macc","Late 2nd–1st c. BCE","approximate",
  "An abridgement of a five-volume work by Jason of Cyrene (2 Macc 2:23).","The temple's desecration and rededication, martyrdoms, and prayer for the dead.")
b("1ES","1 Esdras",["1es","1esd","1 esdras"],"DC","Historical narrative","1Es","1 Esdras","1Esd","c. 2nd c. BCE","approximate",
  "Anonymous Greek work paralleling 2 Chronicles 35–36, Ezra and part of Nehemiah. In Orthodox Bibles (as Esdras A); an appendix in the Vulgate.",
  "The return from exile retold, with the story of the three bodyguards.")
b("MAN","Prayer of Manasseh",["man","prman","prayer of manasseh"],"DC","Prayer","Man","Prayer of Manasses","PrMan","c. 2nd c. BCE – 1st c. CE","debated",
  "Attributed to King Manasseh (compare 2 Chronicles 33:12–13).","A short penitential prayer.")
b("PS2","Psalm 151",["ps151","psalm 151","ps2"],"DC","Poetry","Ps2","Psalm 151","Ps151","Uncertain; a Hebrew form survives at Qumran (11QPsa)","debated",
  "Attributed to David. Included in Orthodox Bibles.","David's victory over Goliath and his anointing.")
b("3MA","3 Maccabees",["3ma","3macc","3 maccabees"],"DC","Historical narrative","3Ma","3 Maccabees","3Macc","c. 1st c. BCE","approximate",
  "Anonymous Alexandrian Jewish work. Included in Orthodox Bibles.","Persecution and deliverance of Egyptian Jews under Ptolemy IV.")
b("2ES","2 Esdras",["2es","2esd","2 esdras","4 ezra"],"DC","Apocalyptic","2Es","2 Esdras","2Esd","Core (chs 3–14) c. 100 CE; chs 1–2, 15–16 later","approximate",
  "The core is a Jewish apocalypse ('4 Ezra') written after the temple's destruction in 70 CE, with later Christian additions. In the Slavonic Bible and the Vulgate appendix.",
  "Ezra's visions wrestling with suffering, justice and the end of the age.")
b("4MA","4 Maccabees",["4ma","4macc","4 maccabees"],"DC","Philosophical discourse","4Ma","4 Maccabees","4Macc","c. 1st c. CE","approximate",
  "Anonymous Greek-speaking Jewish author. An appendix in some Orthodox Bibles.","Reason mastering the passions, illustrated by the Maccabean martyrs.")

PA = "Paul, writing with co-senders named in the opening."
b("MAT","Matthew",["mat","matt","mt"],"NT","Gospel","Mat","Matthew","Matt","c. 80–90 CE","approximate",
  "Anonymous; early tradition (Papias, 2nd c.) attributes it to the apostle Matthew. Most scholars think it used Mark.",
  "Jesus as the Messiah who fulfils Israel's Scriptures; five great discourses including the Sermon on the Mount.")
b("MRK","Mark",["mrk","mar","mk","mark"],"NT","Gospel","Mrk","Mark","Mark","c. 65–75 CE","approximate",
  "Anonymous; early tradition links it to John Mark and Peter's preaching. Widely regarded as the earliest Gospel.",
  "A fast-paced account of Jesus' ministry, the secret of his identity, and his suffering. The ending after 16:8 is textually disputed.")
b("LUK","Luke",["luk","lk","luke"],"NT","Gospel","Luk","Luke","Luke","c. 80–90 CE","approximate",
  "Anonymous; traditionally Luke, Paul's companion. Same author as Acts (Luke 1:1–4; Acts 1:1).",
  "An 'orderly account' of Jesus emphasising the poor, outsiders, prayer and the Spirit.")
b("JHN","John",["jhn","joh","jn","john"],"NT","Gospel","Jhn","John","John","c. 90–110 CE","approximate",
  "Anonymous; attributed to 'the disciple whom Jesus loved' (21:24), traditionally the apostle John. Authorship is debated.",
  "Jesus as the Word made flesh, through signs and long discourses, 'that you may believe' (20:31).")
b("ACT","Acts",["act","acts","ac"],"NT","Historical narrative","Act","Acts","Acts","c. 80–90 CE (some argue early 60s or 2nd c.)","debated",
  "Same author as Luke.","The spread of the Jesus movement from Jerusalem to Rome through Peter and Paul.")
b("ROM","Romans",["rom","ro","rm"],"NT","Letter","Rom","Romans","Rom","c. 57 CE","approximate",PA+" Undisputed letter of Paul.",
  "Paul's fullest account of the gospel, covering sin, righteousness by faith, life in the Spirit, and Israel and the nations.")
b("1CO","1 Corinthians",["1co","1cor","1 cor","1 corinthians"],"NT","Letter","1Co","1 Corinthians","1Cor","c. 53–55 CE","approximate",PA+" Undisputed.",
  "Divisions, ethics, worship, spiritual gifts, love (ch. 13), and the resurrection (ch. 15).")
b("2CO","2 Corinthians",["2co","2cor","2 cor","2 corinthians"],"NT","Letter","2Co","2 Corinthians","2Cor","c. 55–56 CE","approximate",PA+" Undisputed; possibly a composite of several letters.",
  "Paul defends his ministry and writes about strength in weakness and reconciliation.")
b("GAL","Galatians",["gal","ga"],"NT","Letter","Gal","Galatians","Gal","c. 48–55 CE","debated",PA+" Undisputed.",
  "Freedom in Christ; justification by faith rather than works of the law.")
b("EPH","Ephesians",["eph","ep"],"NT","Letter","Eph","Ephesians","Eph","c. 60–62 CE if by Paul; c. 80–90 CE if not","debated",
  "Attributed to Paul; many scholars consider it written by a later follower. Authorship is debated.",
  "The church as one new humanity in Christ, and household ethics.")
b("PHP","Philippians",["php","phil","pp"],"NT","Letter","Php","Philippians","Phil","c. 54–62 CE","approximate",PA+" Undisputed; written from imprisonment.",
  "Joy in suffering and the hymn of Christ's self-emptying (2:5–11).")
b("COL","Colossians",["col"],"NT","Letter","Col","Colossians","Col","c. 60s CE (if Pauline) or later","debated","Attributed to Paul; authorship debated.",
  "The supremacy of Christ (1:15–20) and life in him.")
b("1TH","1 Thessalonians",["1th","1thess","1 thess","1 thessalonians"],"NT","Letter","1Th","1 Thessalonians","1Thess","c. 50–51 CE","approximate",PA+" Widely considered the earliest surviving Christian writing.",
  "Encouragement to a young church and hope concerning those who have died.")
b("2TH","2 Thessalonians",["2th","2thess","2 thess","2 thessalonians"],"NT","Letter","2Th","2 Thessalonians","2Thess","c. 51 CE if Pauline; later if not","debated","Attributed to Paul; authorship debated.",
  "Correction about the Day of the Lord and a call to work.")
PAST = "Attributed to Paul. Many scholars regard the 'Pastoral Epistles' as written by a later follower (c. 90–120 CE); others defend Pauline authorship in the 60s."
b("1TI","1 Timothy",["1ti","1tim","1 tim","1 timothy"],"NT","Letter","1Ti","1 Timothy","1Tim","c. 60s CE or c. 90–120 CE","debated",PAST,"Church order, leadership and sound teaching.")
b("2TI","2 Timothy",["2ti","2tim","2 tim","2 timothy"],"NT","Letter","2Ti","2 Timothy","2Tim","c. 60s CE or c. 90–120 CE","debated",PAST,"A farewell charge to Timothy.")
b("TIT","Titus",["tit","ti"],"NT","Letter","Tit","Titus","Titus","c. 60s CE or c. 90–120 CE","debated",PAST,"Leadership and good works in Crete.")
b("PHM","Philemon",["phm","philem","phlm"],"NT","Letter","Phm","Philemon","Phlm","c. 54–62 CE","approximate",PA+" Undisputed.","Paul appeals for Onesimus, an enslaved man.")
b("HEB","Hebrews",["heb","he"],"NT","Sermon / letter","Heb","Hebrews","Heb","c. 60–95 CE","debated","Anonymous. Once attributed to Paul; Origen (3rd c.) said only God knows who wrote it.",
  "Jesus as the great high priest and the superior new covenant.")
b("JAS","James",["jas","jm","james"],"NT","Letter","Jas","James","Jas","Debated (40s–100 CE)","debated","Attributed to James, traditionally the brother of Jesus; authorship debated.",
  "Practical wisdom about faith shown in works, care for the poor and control of speech.")
b("1PE","1 Peter",["1pe","1pet","1 pet","1 peter","1pt"],"NT","Letter","1Pe","1 Peter","1Pet","c. 60s–90s CE","debated","Attributed to the apostle Peter, written 'through Silvanus' (5:12); authorship debated.",
  "Hope and holy living for suffering Christians.")
b("2PE","2 Peter",["2pe","2pet","2 pet","2 peter","2pt"],"NT","Letter","2Pe","2 Peter","2Pet","c. 100–150 CE (majority critical view)","debated",
  "Attributed to Peter; widely regarded by scholars as pseudonymous. It was among the slowest NT books to gain acceptance.",
  "Warnings against false teachers and the delay of the Lord's coming.")
b("1JN","1 John",["1jn","1jo","1 john","1john"],"NT","Letter","1Jn","1 John","1John","c. 90–110 CE","approximate","Anonymous; traditionally John the apostle.","God is love; testing true belief.")
b("2JN","2 John",["2jn","2jo","2 john","2john"],"NT","Letter","2Jn","2 John","2John","c. 90–110 CE","approximate","'The elder'.","Walk in truth and love.")
b("3JN","3 John",["3jn","3jo","3 john","3john"],"NT","Letter","3Jn","3 John","3John","c. 90–110 CE","approximate","'The elder'.","Hospitality to travelling teachers.")
b("JUD","Jude",["jud","jude","jd"],"NT","Letter","Jud","Jude","Jude","c. 50–100 CE","debated","Attributed to Jude, brother of James. Quotes 1 Enoch (vv. 14–15).",
  "Contend for the faith against intruders.")
b("REV","Revelation",["rev","re","rv","apocalypse"],"NT","Apocalyptic / prophecy","Rev","Revelation","Rev","c. 95 CE (majority view); some argue late 60s","debated",
  "John, exiled on Patmos (1:9); his identity with the apostle is debated since antiquity.",
  "Visions of the risen Christ, judgment, the defeat of evil, and a new heaven and earth.")

CANONS = [
 dict(id="protestant", name="Protestant", tradition="Protestant churches",
      desc="66 books. The Old Testament contains the books of the Hebrew Bible, ordered after the Greek and Latin tradition. Deuterocanonical books are excluded (some Protestant Bibles print them separately as 'Apocrypha').",
      order=[x["id"] for x in B if x["coll"]=="OT"] + [x["id"] for x in B if x["coll"]=="NT"]),
 dict(id="catholic", name="Catholic", tradition="Roman Catholic Church",
      desc="73 books, affirmed at the Council of Trent (1546). Includes Tobit, Judith, 1–2 Maccabees, Wisdom, Sirach and Baruch (with the Letter of Jeremiah as Baruch 6), and the Greek additions to Esther and Daniel.",
      order=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","TOB","JDT","ESG","1MA","2MA",
             "JOB","PSA","PRO","ECC","SNG","WIS","SIR","ISA","JER","LAM","BAR","LJE","EZK","DAN","S3Y","SUS","BEL",
             "HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"],
      notes={"ESG":"Catholic Bibles print Esther with the Greek additions; shown here as a separate book because the source text separates them.",
             "LJE":"Printed as Baruch chapter 6.","S3Y":"Printed as Daniel 3:24–90.","SUS":"Printed as Daniel 13.","BEL":"Printed as Daniel 14."}),
 dict(id="orthodox", name="Eastern Orthodox", tradition="Eastern Orthodox churches (Greek usage)",
      desc="Follows the Septuagint. Adds to the Catholic list 1 Esdras, the Prayer of Manasseh, Psalm 151 and 3 Maccabees; 4 Maccabees often appears as an appendix. Usage varies between national churches (the Slavonic Bible also includes 2 Esdras).",
      order=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","1ES","EZR","NEH","TOB","JDT","ESG","1MA","2MA","3MA",
             "PSA","PS2","MAN","JOB","PRO","ECC","SNG","WIS","SIR",
             "HOS","AMO","MIC","JOL","OBA","JON","NAM","HAB","ZEP","HAG","ZEC","MAL","ISA","JER","BAR","LAM","LJE","EZK","DAN","S3Y","SUS","BEL","4MA","2ES"],
      notes={"1SA":"Called 1 Kingdoms in the Septuagint.","2SA":"Called 2 Kingdoms.","1KI":"Called 3 Kingdoms.","2KI":"Called 4 Kingdoms.",
             "1ES":"Called Esdras A; Ezra–Nehemiah together form Esdras B.","4MA":"Appendix in Greek Bibles.","2ES":"Included in the Slavonic Bible; not in the Greek canon.",
             "MAN":"Often placed among the Odes after the Psalms."}),
 dict(id="tanakh", name="Jewish Tanakh", tradition="Rabbinic Judaism",
      desc="The Hebrew Bible, in three parts called Torah (Law), Nevi'im (Prophets) and Ketuvim (Writings). Traditionally counted as 24 books (Samuel, Kings, Chronicles, Ezra–Nehemiah and the Twelve Prophets each count as one). Same content as the Protestant Old Testament in a different order; there is no New Testament.",
      order=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","1SA","2SA","1KI","2KI","ISA","JER","EZK",
             "HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL",
             "PSA","PRO","JOB","SNG","RUT","LAM","ECC","EST","DAN","EZR","NEH","1CH","2CH"],
      sections=[["Torah",0,5],["Nevi'im",5,26],["Ketuvim",26,39]]),
]
# Catholic & Orthodox: append NT. Catholic has Esther as ESG; the Hebrew-only EST is
# still shown as part of the canon because the source separates them.
for c in CANONS:
    if c["id"] in ("catholic","orthodox"):
        o=c["order"]; i=o.index("ESG"); o.insert(i,"EST")
        c["order"] = o + [x["id"] for x in B if x["coll"]=="NT"]
